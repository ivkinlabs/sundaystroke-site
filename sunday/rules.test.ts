import { describe, expect, it } from 'vitest';
import { copyProblems, issueProblems, shapeProblems } from './rules.ts';
import { LONG_ISSUE, candidatesFor } from './testIssue.ts';
import type { RuleContext } from './rules.ts';
import type { CandidateFile, IssueStage } from './types.ts';
import type { SundayDrill, SundayIllustration, SundayLead, SundayLongIssue, SundayQuickHit, SundayRule } from '../src/types/sunday.ts';
import { SUNDAY_ISSUES } from '../src/data/sunday.ts';

const EARLIER = SUNDAY_ISSUES.filter((issue) => issue.slug < LONG_ISSUE.slug);

function context(candidates: CandidateFile = candidatesFor(LONG_ISSUE), stage: IssueStage = 'draft'): RuleContext {
  return { earlierIssues: EARLIER, candidates, stage };
}

const problemsOf = (issue: SundayLongIssue, rules: RuleContext = context()): string => issueProblems(issue, rules).join('\n');
const withLead = (changes: Partial<SundayLead>): SundayLongIssue => ({ ...LONG_ISSUE, lead: { ...LONG_ISSUE.lead, ...changes } });
const withRule = (changes: Partial<SundayRule>): SundayLongIssue => ({ ...LONG_ISSUE, rule: { ...LONG_ISSUE.rule, ...changes } });
const withDrill = (changes: Partial<SundayDrill>): SundayLongIssue => ({ ...LONG_ISSUE, drill: { ...LONG_ISSUE.drill, ...changes } });
const withDiagram = (changes: Partial<SundayIllustration>): SundayLongIssue => withRule({ diagram: { ...LONG_ISSUE.rule.diagram, ...changes } });

function withHit(at: number, changes: Partial<SundayQuickHit>): SundayLongIssue {
  return { ...LONG_ISSUE, quickHits: LONG_ISSUE.quickHits.map((hit, index) => (index === at ? { ...hit, ...changes } : hit)) };
}

describe('issueProblems', () => {
  it('accepts an issue of about a thousand words with a lead, a rule, a drill and quick hits', () => {
    expect(issueProblems(LONG_ISSUE, context())).toEqual([]);
  });

  it('holds every part to its length', () => {
    expect(problemsOf(withLead({ body: 'Smith won by two at Lakeside.' }))).toContain('the lead has 6 words; 280 to 420 allowed');
    expect(problemsOf(withLead({ take: 'Keep your own score.' }))).toContain('the take has 4 words; 70 to 140 allowed');
    expect(problemsOf(withRule({ body: 'You may move twigs.' }))).toContain('the rule has 4 words; 140 to 240 allowed');
    expect(problemsOf(withDrill({ body: 'Putt to four tees.' }))).toContain('the drill has 4 words; 90 to 180 allowed');
    expect(problemsOf(withDrill({ steps: LONG_ISSUE.drill.steps.slice(0, 2) }))).toContain('the drill has 2 steps; 3 to 5 allowed');
    expect(problemsOf(withHit(0, { body: 'A clock is coming.' }))).toContain('"A shot clock at qualifying school" has 4 words; 35 to 80 allowed');
  });

  it('wants the draft near a thousand words, and lets the check drop quick hits below it', () => {
    const short = withLead({ body: LONG_ISSUE.lead.body.split('\n\n').slice(0, 3).join('\n\n') });
    expect(problemsOf(short)).toMatch(/the issue has \d+ words; 850 to 1300 allowed/);
    const two = { ...LONG_ISSUE, quickHits: LONG_ISSUE.quickHits.slice(0, 2) };
    expect(problemsOf(two, context(candidatesFor(two), 'checked'))).not.toContain('850 to 1300');
  });

  it('wants three quick hits from the writer and keeps a checked issue with two', () => {
    const two = { ...LONG_ISSUE, quickHits: LONG_ISSUE.quickHits.slice(0, 2) };
    expect(problemsOf(two, context(candidatesFor(two), 'draft'))).toContain('the issue has 2 quick hits; 3 to 5 allowed');
    expect(issueProblems(two, context(candidatesFor(two), 'checked'))).toEqual([]);
  });

  it('fails the copy-editing tells of machine writing anywhere in the issue', () => {
    expect(problemsOf(withLead({ take: `${LONG_ISSUE.lead.take} It was not just a win, but a statement.` }))).toContain('the take reads as machine-written: a "not X but Y" contrast');
    expect(problemsOf(withHit(1, { body: `${LONG_ISSUE.quickHits[1]?.body ?? ''} Ultimately, the clubs decide.` }))).toContain('"County unions back winter scores" reads as machine-written: a one-line closer');
    expect(problemsOf(withDrill({ steps: ['Putt to each tee — nearest first.', ...LONG_ISSUE.drill.steps.slice(1)] }))).toContain('drill step 1 reads as machine-written: a dash');
    expect(problemsOf(withDiagram({ caption: 'A pivotal moment for every golfer stuck in a bunker this winter.' }))).toContain("the diagram's caption reads as machine-written: a stock AI word (\"pivotal\")");
  });

  it("takes the lead and quick hits only from the week's collected stories, in their own sections", () => {
    const candidates = candidatesFor(LONG_ISSUE);
    const stale = { ...candidates, candidates: candidates.candidates.slice(1) };
    expect(problemsOf(LONG_ISSUE, context(stale))).toContain("the lead \"Smith wins at Lakeside after a closing 63\" links https://www.skysports.com/golf/news/1, which is not one of this week's collected stories");
    const moved = { ...candidates, candidates: candidates.candidates.map((candidate) => ({ ...candidate, section: 'tracer' as const })) };
    expect(problemsOf(LONG_ISSUE, context(moved))).toContain('the lead "Smith wins at Lakeside after a closing 63" comes from Sky Sports, which belongs in the tracer section');
    const old = { ...candidates, candidates: candidates.candidates.map((candidate, at) => (at === 0 ? { ...candidate, published: '2026-11-20T10:00:00.000Z' } : candidate)) };
    expect(problemsOf(LONG_ISSUE, context(old))).toContain('outside the 7 days before the issue');
  });

  it('credits each source once, with the name its feed or reference site gives', () => {
    expect(problemsOf(withHit(0, { sourceLabel: 'BBC' }))).toContain('the quick hit "A shot clock at qualifying school" must credit "BBC Sport"');
    expect(problemsOf(withRule({ sourceLabel: 'The R&A' }))).toContain('the rule must credit "R&A"');
    expect(problemsOf(withDrill({ sourceLabel: 'Golf' }))).toContain('the drill must credit "GOLF.com"');
    expect(problemsOf(withHit(0, { sourceUrl: LONG_ISSUE.lead.sourceUrl }))).toContain(`${LONG_ISSUE.lead.sourceUrl} is used twice; every part needs its own source`);
  });

  it('leaves the credit to the source card and keeps it out of the text', () => {
    expect(problemsOf(withLead({ take: `${LONG_ISSUE.lead.take} Sky Sports said the wind dropped.` }))).toContain('the lead "Smith wins at Lakeside after a closing 63" names Sky Sports in its text; its source card already credits it');
    expect(problemsOf(withHit(0, { body: `${LONG_ISSUE.quickHits[0]?.body ?? ''} BBC Sport has more, and BBC Sport has the dates.` }))).toContain('names BBC Sport in its text');
    expect(problemsOf(withRule({ body: `${LONG_ISSUE.rule.body} According to the R&A, that is the rule.` }))).toContain('the rule "You may clear loose twigs from a bunker" names R&A in its text; its source card already credits it');
  });

  it('takes the rule from the rule books and the drill from a known coaching site', () => {
    expect(problemsOf(withRule({ sourceUrl: 'https://golf.com/rules/bunker/' }))).toContain('the rule must link a page on www.randa.org, randa.org, www.usga.org, usga.org');
    expect(problemsOf(withDrill({ sourceUrl: 'http://golf.com/instruction/ladder/' }))).toContain('the drill must link a page on');
    expect(problemsOf(withRule({ rule: 'the bunker rule' }))).toContain('the rule must be named like "Rule 12.2", not "the bunker rule"');
    expect(problemsOf(withRule({ rule: 'Rule 12.2b' }))).toBe('');
  });

  it('wants a drawn diagram and drawing that fit their canvas', () => {
    const noMarks = LONG_ISSUE.rule.diagram.shapes.filter((shape) => shape.kind !== 'mark');
    expect(problemsOf(withDiagram({ shapes: noMarks }))).toContain('the diagram needs at least one ball, flag, peg, target or player');
    expect(problemsOf(withDiagram({ shapes: [...LONG_ISSUE.rule.diagram.shapes, { kind: 'mark', mark: 'ball', at: [410, 20] }] }))).toContain('the diagram draws outside its 400 by 240 canvas');
    expect(problemsOf(withDiagram({ shapes: [...LONG_ISSUE.rule.diagram.shapes, { kind: 'label', at: [10, 10], text: 'A label far too long to fit' }] }))).toContain("the diagram's labels must be 1 to 24 characters");
    expect(problemsOf(withDiagram({ shapes: [...LONG_ISSUE.rule.diagram.shapes, { kind: 'label', at: [330, 100], text: 'No club on the sand' }] }))).toContain("the diagram's label \"No club on the sand\" runs past the edge of the canvas");
    expect(problemsOf(withDiagram({ caption: 'A bunker.' }))).toContain("the diagram's caption has 2 words; 6 to 35 allowed");
    expect(problemsOf(withDiagram({ shapes: LONG_ISSUE.rule.diagram.shapes.slice(3, 5) }))).toContain('the diagram has 2 shapes; 4 to 40 allowed');
    const labels = ['Ball', 'Flag', 'Drop zone', 'Line'].map((text, at) => ({ kind: 'label' as const, at: [20 + at * 60, 20] as const, text }));
    expect(problemsOf(withDiagram({ shapes: [...LONG_ISSUE.rule.diagram.shapes.filter((shape) => shape.kind !== 'label'), ...labels] }))).toBe('');
  });

  it('keeps disc golf in the disc golf quick hits', () => {
    expect(problemsOf(withHit(0, { body: `${LONG_ISSUE.quickHits[0]?.body ?? ''} Disc golf will follow.` }))).toContain('disc golf is named in a golf quick hit');
    expect(problemsOf({ ...LONG_ISSUE, summary: 'Disc golf and more.' })).toContain('disc golf is named outside the Disc golf quick hits');
  });

  it('fails an issue that names an app, a store or a download', () => {
    expect(problemsOf(withLead({ take: `${LONG_ISSUE.lead.take} Get the app.` }))).toContain('the copy names an app');
    expect(problemsOf({ ...LONG_ISSUE, summary: 'Get it on the App Store.' })).toContain('the copy names an app store');
    expect(problemsOf(withHit(2, { preview: { title: 'Get the PDGA app', siteName: 'PDGA', description: '', image: null } }))).toContain('has a preview code would not fill');
  });

  it('rejects a quick hit that copies eight words in a row from its source', () => {
    const candidates = candidatesFor(LONG_ISSUE);
    const copied = { ...candidates, candidates: candidates.candidates.map((candidate) => ({ ...candidate, excerpt: 'Officials will time every group on the front nine and warn a player once.' })) };
    expect(problemsOf(LONG_ISSUE, context(copied))).toContain('copies its source word for word: "officials will time every group on the front"');
  });

  it('rejects a wrong number, date or title', () => {
    const problems = problemsOf({ ...LONG_ISSUE, number: 7, date: 'Sunday 6 Dec 2026' });
    expect(problems).toContain('number must be 4');
    expect(problems).toContain('date must read "Sunday 6 December 2026"');
  });
});

describe('shapeProblems', () => {
  it("wants exactly the long format's fields", () => {
    expect(shapeProblems(LONG_ISSUE)).toEqual([]);
    expect(shapeProblems({ ...LONG_ISSUE, editorNote: 'A word from us.' })).toEqual(['the issue must have exactly the fields slug, number, date, title, pageTitle, summary, format, lead, rule, drill, quickHits']);
    expect(shapeProblems({ ...LONG_ISSUE, lead: { ...LONG_ISSUE.lead, photo: 'https://x/a.jpg' } })).toEqual(['the lead must have exactly the fields headline, body, take, sourceLabel, sourceUrl, published, preview']);
    const photo = { ...LONG_ISSUE.rule.diagram, shapes: [...LONG_ISSUE.rule.diagram.shapes, { kind: 'photo', src: 'x' }] };
    expect(shapeProblems({ ...LONG_ISSUE, rule: { ...LONG_ISSUE.rule, diagram: photo } })).toEqual(['each shape in the diagram must be an area, mark, line or label']);
    const hit = { ...LONG_ISSUE.quickHits[0], storeUrl: 'https://apps.apple.com/app/id1' };
    expect(shapeProblems({ ...LONG_ISSUE, quickHits: [hit] })).toEqual(['each quick hit must have exactly the fields section, headline, body, sourceLabel, sourceUrl, published, preview']);
    expect(shapeProblems({ ...LONG_ISSUE, leadText: 'x' })).toHaveLength(1);
    const sand = { ...LONG_ISSUE.rule.diagram, shapes: [{ kind: 'area', surface: 'sand', points: [[0, 0], [10, 0], [10, 10]] }] };
    expect(shapeProblems({ ...LONG_ISSUE, rule: { ...LONG_ISSUE.rule, diagram: sand } })).toEqual(['each area in the diagram needs a surface (fairway, rough, green, bunker, water, tee) and [x, y] points']);
    const teeMark = { ...LONG_ISSUE.drill.drawing, shapes: [{ kind: 'mark', mark: 'tee', at: [1, 2, 3] }] };
    expect(shapeProblems({ ...LONG_ISSUE, drill: { ...LONG_ISSUE.drill, drawing: teeMark } })).toEqual(['each mark in the drawing needs a mark (ball, flag, peg, target, player) and an [x, y] point']);
    const news = { ...LONG_ISSUE.quickHits[0], section: 'news' };
    expect(shapeProblems({ ...LONG_ISSUE, quickHits: [news] })).toEqual(['each quick hit needs a section of golf or tracer, text fields and a published date']);
  });
});

describe('every published issue', () => {
  it('promotes nothing and breaks no copy rule', () => {
    for (const issue of SUNDAY_ISSUES) expect(copyProblems(issue), issue.slug).toEqual([]);
  });

  it('reads the issues written before the long format as brief issues', () => {
    expect(SUNDAY_ISSUES.filter((issue) => issue.format === 'brief').map((issue) => issue.slug)).toEqual(['2026-11-01', '2026-11-22', '2026-11-29']);
  });
});
