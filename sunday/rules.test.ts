import { describe, expect, it } from 'vitest';
import { issueProblems, issueWords, reviewIssueFile, sentenceCount } from './rules.ts';
import { DRAFT_ISSUE, candidatesFor } from './testIssue.ts';
import type { RuleContext } from './rules.ts';
import type { CandidateFile } from './types.ts';
import type { SundayLongIssue, SundayQuickHit } from '../src/types/sunday.ts';
import { SUNDAY_PAGES } from '../src/data/sunday.ts';

function context(candidates: CandidateFile = candidatesFor(DRAFT_ISSUE)): RuleContext {
  return { earlierIssues: SUNDAY_PAGES, candidates };
}

function problems(issue: SundayLongIssue): readonly string[] {
  return issueProblems(issue, context());
}

const firstHit = DRAFT_ISSUE.quickHits[0];
if (firstHit === undefined) throw new Error('fixture quick hit missing');

function withFirstHit(changes: Partial<SundayQuickHit>): SundayLongIssue {
  return { ...DRAFT_ISSUE, quickHits: [{ ...firstHit, ...changes }, ...DRAFT_ISSUE.quickHits.slice(1)] };
}

function withLead(changes: Partial<SundayLongIssue['lead']>): SundayLongIssue {
  return { ...DRAFT_ISSUE, lead: { ...DRAFT_ISSUE.lead, ...changes } };
}

describe('the long issue rules', () => {
  it('accept a long issue of about 1,000 words that follows them', () => {
    expect(problems(DRAFT_ISSUE)).toEqual([]);
    expect(issueWords(DRAFT_ISSUE)).toBeGreaterThanOrEqual(800);
  });

  it('refuse a new issue in the old short format, naming the long shape', () => {
    const review = reviewIssueFile({ slug: '2026-12-13', sections: [] }, context());
    expect(review.issue).toBeNull();
    expect(review.problems.at(-1)).toContain('SundayLongIssue');
  });

  it('name what is wrong with a drawing that would not render', () => {
    const broken = { ...DRAFT_ISSUE, drill: { ...DRAFT_ISSUE.drill, drawing: { ...DRAFT_ISSUE.drill.drawing, alt: '' } } };
    const review = reviewIssueFile(broken, context());
    expect(review.issue).toBeNull();
    expect(review.problems.join('\n')).toContain('the drill drawing');
  });

  it('hold each part to its word range', () => {
    expect(problems(withLead({ paragraphs: ['A short lead.'] }))).toContain('the lead has 3 words; 250 to 450 allowed');
    expect(problems(withLead({ take: 'Lay up.' }))).toContain("the lead's take has 2 words; 40 to 110 allowed");
    const thinRule = { ...DRAFT_ISSUE, rule: { ...DRAFT_ISSUE.rule, paragraphs: ['Drop it near the line.'] } };
    expect(problems(thinRule)).toContain('the rule has 5 words; 120 to 250 allowed');
    const twoSteps = { ...DRAFT_ISSUE, drill: { ...DRAFT_ISSUE.drill, steps: DRAFT_ISSUE.drill.steps.slice(0, 2) } };
    expect(problems(twoSteps)).toContain('the drill has 2 steps; 3 to 6 allowed');
    expect(problems(withFirstHit({ line: 'It moved.' }))).toContain('the quick hit "Season finale moves" has 2 words; 15 to 50 allowed');
    expect(problems(withLead({ paragraphs: DRAFT_ISSUE.lead.paragraphs.slice(0, 2) }))).toContain('the lead has 2 paragraphs; 3 to 5 allowed');
    const padded = withLead({ paragraphs: Array.from({ length: 4 }, () => DRAFT_ISSUE.lead.paragraphs).flat() });
    expect(problems(padded).join('\n')).toMatch(/the issue has \d+ words; 800 to 1300 allowed/);
  });

  it('keep 800 words even if the check drops every quick hit it may', () => {
    const [first = '', second = '', third = ''] = DRAFT_ISSUE.lead.paragraphs;
    const longHit: SundayQuickHit = { ...firstHit, headline: 'A longer quick hit', line: `${second.split('. ').slice(0, 2).join('. ')}.` };
    const short: SundayLongIssue = { ...withLead({ paragraphs: [first, second, third.split('. ').slice(0, 4).join('. ')] }), quickHits: [...DRAFT_ISSUE.quickHits, longHit] };
    expect(issueWords(short)).toBeGreaterThanOrEqual(800);
    expect(problems(short).join('\n')).toMatch(/with only its 3 shortest quick hits, which is all the check may keep; at least 800 needed/);
  });

  it('keep the lead to a collected golf story and every story inside the week', () => {
    const discLead = withLead({ source: { label: 'PDGA', url: 'https://www.pdga.com/news/1', published: '2026-12-11', preview: null } });
    expect(problems(discLead).join('\n')).toContain('the lead must be a golf story, not one from PDGA');
    expect(problems(withLead({ source: { ...DRAFT_ISSUE.lead.source, url: 'https://example.com/elsewhere' } })).join('\n')).toContain("not one of this week's collected stories");
    expect(problems(withFirstHit({ source: { ...firstHit.source, published: '2026-12-01' } }))).toContain('the quick hit "Season finale moves" must carry its source\'s date, 2026-12-10');
    expect(problems(withFirstHit({ source: DRAFT_ISSUE.lead.source }))).toContain('the quick hit "Season finale moves" repeats a source');
  });

  it('allow disc golf only in a quick hit from a disc golf feed', () => {
    expect(problems(withFirstHit({ line: 'A disc golf tour moves its last event of the year to March, two weeks later than usual.' }))).toContain('the quick hit "Season finale moves" names disc golf, but its story comes from a golf feed');
    expect(problems({ ...DRAFT_ISSUE, summary: 'Disc golf dates and a pond drop.' })).toContain('the copy names disc golf outside a quick hit from a disc golf feed or an event');
  });

  it('take the rule from the official rules and never repeat a rule of the week', () => {
    const elsewhere = { ...DRAFT_ISSUE, rule: { ...DRAFT_ISSUE.rule, source: { ...DRAFT_ISSUE.rule.source, url: 'https://golf.com/rules/17' } } };
    expect(problems(elsewhere)).toContain('the rule must link the official rules at www.randa.org or www.usga.org');
    const usga = { ...DRAFT_ISSUE, rule: { ...DRAFT_ISSUE.rule, source: { ...DRAFT_ISSUE.rule.source, url: 'https://www.usga.org/rules/17.html' } } };
    expect(problems(usga)).toContain('the rule must credit "USGA"');
    expect(problems({ ...DRAFT_ISSUE, rule: { ...DRAFT_ISSUE.rule, reference: 'the pond rule' } })).toContain('the rule reference "the pond rule" must read like "Rule 17.1d"');
    const dated = { ...DRAFT_ISSUE, rule: { ...DRAFT_ISSUE.rule, source: { ...DRAFT_ISSUE.rule.source, published: '2026-12-10' } } };
    expect(problems(dated)).toContain('the rule source is the rule book, so its published date must be null');
    const earlier: SundayLongIssue = { ...DRAFT_ISSUE, slug: '2026-12-06', number: 4 };
    const next: SundayLongIssue = { ...DRAFT_ISSUE, slug: '2026-12-13', number: 5 };
    expect(issueProblems(next, { earlierIssues: [...SUNDAY_PAGES, earlier], candidates: candidatesFor(next) })).toContain('Rule 17.1d was already the rule of the week on 2026-12-06');
  });

  it("keep the take as the issue's voice, so the long issue has no editor's note", () => {
    expect(problems({ ...DRAFT_ISSUE, editorNote: 'A word from us.' })).toContain("editorNote must be null: the lead's take is the issue's own voice");
  });

  it('fail writing that keeps one of the listed AI tells, drawings included', () => {
    expect(problems(withLead({ take: `${DRAFT_ISSUE.lead.take} It was not only a win.` }))).toContain('the lead keeps a contrast reveal ("not only")');
    expect(problems({ ...DRAFT_ISSUE, summary: 'A pivotal playoff and a pond drop.' })).toContain('the summary keeps an AI vocabulary word ("pivotal")');
    expect(problems(withFirstHit({ headline: 'Finale moves – again' }))).toContain('the quick hit "Finale moves – again" keeps an em or en dash ("–")');
    const drawing = { ...DRAFT_ISSUE.drill.drawing, caption: 'A crucial gate for your stroke.' };
    expect(problems({ ...DRAFT_ISSUE, drill: { ...DRAFT_ISSUE.drill, drawing } })).toContain('the drill drawing keeps an AI vocabulary word ("crucial")');
  });

  it('name each source once, on its card, never in the write-up', () => {
    expect(problems(withLead({ take: `${DRAFT_ISSUE.lead.take} BBC Sport reported it first.` }))).toContain('the lead credits BBC Sport in its text; its source card already names it');
    const rule = { ...DRAFT_ISSUE.rule, paragraphs: [...DRAFT_ISSUE.rule.paragraphs, 'According to The R&A, the drop is two club-lengths.'] };
    expect(problems({ ...DRAFT_ISSUE, rule })).toContain('the rule credits The R&A in its text; its source card already names it');
  });

  it('refuse a story copied word for word from its feed', () => {
    const candidates = candidatesFor(DRAFT_ISSUE);
    const copiedFrom = { ...candidates, candidates: candidates.candidates.map((candidate) => ({ ...candidate, excerpt: DRAFT_ISSUE.lead.take })) };
    expect(issueProblems(DRAFT_ISSUE, context(copiedFrom)).join('\n')).toContain('the lead copies its source word for word');
  });

  it('refuse promotion and a broken event link', () => {
    expect(problems({ ...DRAFT_ISSUE, summary: 'Get the app on the App Store.' })).toEqual(expect.arrayContaining(['the copy names an app', 'the copy names an app store']));
    const event = DRAFT_ISSUE.events[0];
    if (event === undefined) throw new Error('fixture event missing');
    expect(problems({ ...DRAFT_ISSUE, events: [{ ...event, url: 'http://example.com/hero' }] })).toContain('the event "Hero World Challenge" must link a plain https page');
  });

  it('check the header against the issues before it', () => {
    const found = problems({ ...DRAFT_ISSUE, number: 3, date: 'Sunday 13 Dec 2026' });
    expect(found).toContain('number must be 4');
    expect(found).toContain('date must read "Sunday 13 December 2026"');
  });

  it('count sentences without splitting on common abbreviations', () => {
    expect(sentenceCount('Dr. Smith won in the U.S. on Sunday.')).toBe(1);
    expect(sentenceCount('He won. She was second!')).toBe(2);
    expect(sentenceCount('Scheffler won by two and heads home to the U.S.')).toBe(1);
  });
});
