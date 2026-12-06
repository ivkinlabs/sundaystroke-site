import { describe, expect, it } from 'vitest';
import { issueFileProblems, issueProblems, sentenceCount, shapeProblems, tellProblems } from './rules.ts';
import { MIN_CHECKED_ITEMS, MIN_DRAFT_ITEMS } from './sources.ts';
import { ISSUE_TWO, candidatesFor } from './testIssue.ts';
import type { RuleContext } from './rules.ts';
import type { CandidateFile } from './types.ts';
import type { SundayIssue, SundaySection } from '../src/types/sunday.ts';
import { FROZEN_CLASSIC_ISSUES } from './frozenIssues.ts';

const TELLS_CHECKED_FROM: string = '2026-12-06';
const issueOne = FROZEN_CLASSIC_ISSUES[0];
if (issueOne === undefined) throw new Error('issue 1 is missing');

function context(candidates: CandidateFile = candidatesFor(ISSUE_TWO), minItems: number = MIN_CHECKED_ITEMS): RuleContext {
  return { earlierIssues: [issueOne], candidates, minItems };
}

const golfStory = ISSUE_TWO.sections[0]?.items[0];
if (golfStory === undefined) throw new Error('fixture golf story missing');

function withGolf(changes: Partial<SundaySection>): SundayIssue {
  const [golf, tracer] = ISSUE_TWO.sections;
  if (golf === undefined || tracer === undefined) throw new Error('fixture sections missing');
  return { ...ISSUE_TWO, sections: [{ ...golf, ...changes }, tracer] };
}

const storyProblems = (changes: Partial<typeof golfStory>): readonly string[] => issueProblems(withGolf({ items: [{ ...golfStory, ...changes }] }), context());

describe('issueProblems', () => {
  it('accepts an issue that follows the rules', () => {
    expect(issueProblems(ISSUE_TWO, context())).toEqual([]);
  });

  it('accepts a thin week with a single story', () => {
    const thin = { ...ISSUE_TWO, sections: ISSUE_TWO.sections.slice(0, 1) };
    expect(issueProblems(thin, context())).toEqual([]);
  });

  it('rejects disc golf in the Golf section or the summary', () => {
    const golfItem = { ...golfStory, body: `${golfStory.body} A disc golf story.` };
    expect(issueProblems(withGolf({ items: [golfItem] }), context())).toContain('disc golf is named in the Golf section');
    expect(issueProblems({ ...ISSUE_TWO, summary: 'Disc golf this week.' }, context())).toContain('disc golf is named outside the Disc golf section');
  });

  it('fails an issue that names an app, a store or a download', () => {
    const story = (extra: string): SundayIssue => withGolf({ items: [{ ...golfStory, body: `${golfStory.body} ${extra}` }] });
    expect(issueProblems(story('Smith won. Film your own swing with Tracer.'), context())).toContain('the copy names an app');
    expect(issueProblems(story('Smith won. Our Golf GPS app has the yardages.'), context())).toContain('the copy names an app');
    expect(issueProblems({ ...ISSUE_TWO, editorNote: `${ISSUE_TWO.editorNote ?? ''} Get the app.` }, context())).toContain('the copy names an app');
    expect(storyProblems({ whyItMatters: 'Download it and try the drill yourself.' })).toContain('the copy asks for a download');
    const promotedPreview = { title: 'Get the ESPN app', siteName: 'ESPN', description: '', image: null };
    expect(storyProblems({ preview: promotedPreview })).toContain('"A final-round charge" has a preview code would not fill');
    expect(issueProblems({ ...ISSUE_TWO, summary: 'Get it on the App Store.' }, context())).toContain('the copy names an app store');
    expect(issueProblems({ ...ISSUE_TWO, pageTitle: 'Download it free | SundayStroke' }, context())).toContain('the copy asks for a download');
    expect(issueProblems({ ...ISSUE_TWO, summary: 'Find it on the Play-Store.' }, context())).toContain('the copy names an app store');
    expect(issueProblems(story('Smith won. Golf-GPS has it.'), context())).toContain('the copy names an app');
    expect(issueProblems(story('Smith shot 63 to win by two, a happy approach to a title.'), context())).toEqual([]);
  });

  it('rejects a story that is not among the stories collected this week', () => {
    const stale = { ...candidatesFor(ISSUE_TWO), candidates: candidatesFor(ISSUE_TWO).candidates.slice(1) };
    expect(issueProblems(ISSUE_TWO, context(stale)).join()).toContain("not one of this week's collected stories");
  });

  it('rejects a golf source in the Disc golf section and a wrong credit', () => {
    const candidates = candidatesFor(ISSUE_TWO);
    const moved = { ...candidates, candidates: candidates.candidates.map((candidate) => ({ ...candidate, section: 'golf' as const, sourceName: 'GOLF.com' })) };
    const problems = issueProblems(ISSUE_TWO, context(moved)).join('\n');
    expect(problems).toContain('belongs in the golf section');
    expect(problems).toContain('must credit "GOLF.com"');
  });

  it('holds each write-up to 60 to 150 words and one line on why it matters', () => {
    const short = storyProblems({ body: 'Smith won by two.' }).join('\n');
    expect(short).toContain('"A final-round charge" has 4 words; 60 to 150 allowed');
    const long = storyProblems({ body: `${golfStory.body} ${golfStory.body} ${golfStory.body}` }).join('\n');
    expect(long).toContain('words; 60 to 150 allowed');
    const twoLines = storyProblems({ whyItMatters: 'Play your own game. Ignore the board.' }).join('\n');
    expect(twoLines).toContain('says why it matters in 2 sentences; one allowed');
    expect(storyProblems({ whyItMatters: null })).toContain('"A final-round charge" has no line on why it matters');
  });

  it('holds the editor\'s note to 60 to 120 words of our own', () => {
    expect(issueProblems({ ...ISSUE_TWO, editorNote: null }, context())).toContain("the issue has no editor's note");
    expect(issueProblems({ ...ISSUE_TWO, editorNote: 'A short week.' }, context())).toContain("the editor's note has 3 words; 60 to 120 allowed");
  });

  it('rejects a write-up that copies eight words in a row from its source', () => {
    const candidates = candidatesFor(ISSUE_TWO);
    const copiedFrom = { ...candidates, candidates: candidates.candidates.map((candidate, at) => (at === 0 ? { ...candidate, excerpt: 'He made seven birdies and no bogeys on the way to a 63.' } : candidate)) };
    expect(issueProblems(ISSUE_TWO, context(copiedFrom)).join()).toContain('copies its source word for word: "he made seven birdies and no bogeys on"');
    const fromPreview = { title: 'Smith wins', siteName: 'BBC Sport', description: 'It was the first title of his career after four years of near misses.', image: null };
    expect(storyProblems({ preview: fromPreview }).join()).toContain('copies its source word for word');
  });

  it('dates each story from its source and wants an https preview image', () => {
    expect(storyProblems({ published: '2026-11-10' })).toContain('"A final-round charge" must carry its source\'s date, 2026-11-13');
    const preview = { title: 'Smith wins', siteName: 'BBC Sport', description: '', image: 'http://example.com/a.jpg' };
    expect(storyProblems({ preview })).toContain('"A final-round charge" has a preview code would not fill');
    expect(storyProblems({ preview: { ...preview, image: 'https://me:pw@example.com/a.jpg' } })).toHaveLength(1);
  });

  it('wants three stories from the writer and keeps a checked issue with fewer', () => {
    expect(issueProblems(ISSUE_TWO, context(candidatesFor(ISSUE_TWO), MIN_DRAFT_ITEMS))).toContain('2 items; 3 to 5 allowed');
    expect(issueProblems(ISSUE_TWO, context(candidatesFor(ISSUE_TWO), MIN_CHECKED_ITEMS))).toEqual([]);
  });

  it('rejects more than five items and a repeated source', () => {
    const six = withGolf({ items: Array.from({ length: 5 }, () => golfStory) });
    const problems = issueProblems(six, context()).join('\n');
    expect(problems).toContain('6 items');
    expect(problems).toContain('repeats a source');
  });

  it('rejects a wrong number, date or title and an existing date', () => {
    const wrong = { ...ISSUE_TWO, number: 3, date: 'Sunday 15 Nov 2026' };
    const problems = issueProblems(wrong, context()).join('\n');
    expect(problems).toContain('number must be 2');
    expect(problems).toContain('date must read "Sunday 15 November 2026"');
    const again = { ...issueOne };
    expect(issueProblems(again, { ...context(candidatesFor(issueOne)) }).join()).toContain('already exists');
  });

  it('fails writing that keeps one of the listed AI tells', () => {
    expect(storyProblems({ body: `${golfStory.body} It was not just a win.` })).toContain('"A final-round charge" keeps a contrast reveal ("not just")');
    expect(issueProblems({ ...ISSUE_TWO, summary: 'A pivotal charge and a putting habit.' }, context())).toContain('the summary keeps an AI vocabulary word ("pivotal")');
    expect(issueProblems({ ...ISSUE_TWO, editorNote: `${ISSUE_TWO.editorNote ?? ''} He won 3–2.` }, context())).toContain("the editor's note keeps an em or en dash (\"–\")");
    expect(storyProblems({ headline: 'Smith’s final-round charge' })).toContain('"Smith’s final-round charge" keeps a curly quote ("’")');
  });

  it('names each source once, on its card, never in the write-up', () => {
    expect(storyProblems({ body: `${golfStory.body} BBC Sport reported it first.` })).toContain('"A final-round charge" credits BBC Sport in its text; its source card already names it');
    expect(storyProblems({ whyItMatters: 'As the BBC Sport report says, play your own round and ignore the scores.' })).toContain('"A final-round charge" credits BBC Sport in its text; its source card already names it');
    expect(storyProblems({ body: `${golfStory.body} Read the full story at BBC Sport.` }).join()).toContain('credits BBC Sport in its text');
    expect(issueProblems(ISSUE_TWO, context()).join()).not.toContain('credits PDGA');
    const skyStory = { ...golfStory, sourceLabel: 'Sky Sports', body: `${golfStory.body} Sky Sports' report has the card.` };
    expect(issueProblems(withGolf({ items: [skyStory] }), context()).join()).toContain('credits Sky Sports in its text');
    const pdgaStory = { ...golfStory, sourceLabel: 'PDGA', body: `${golfStory.body} He qualified per PDGA rules via the PDGA Pro Tour.` };
    expect(issueProblems(withGolf({ items: [pdgaStory] }), context()).join()).not.toContain('credits PDGA');
  });

  it('counts sentences without splitting on common abbreviations', () => {
    expect(sentenceCount('Dr. Smith won in the U.S. on Sunday.')).toBe(1);
    expect(sentenceCount('He won. She was second!')).toBe(2);
    expect(sentenceCount('Scheffler won by two and heads home to the U.S.')).toBe(1);
  });
});

describe('the issues published in the earlier layouts', () => {
  it('follows the rules against the issues before it, or for an earlier layout at least promotes nothing', () => {
    FROZEN_CLASSIC_ISSUES.forEach((issue, at) => {
      const problems = issueProblems(issue, { earlierIssues: FROZEN_CLASSIC_ISSUES.slice(0, at), candidates: candidatesFor(issue), minItems: MIN_CHECKED_ITEMS });
      const earlierLayout = issue.editorNote === null;
      const beforeTellsCheck = issue.slug < TELLS_CHECKED_FROM;
      const tells = new Set(tellProblems(issue));
      const judged = beforeTellsCheck ? problems.filter((problem) => !tells.has(problem)) : problems;
      expect(earlierLayout ? judged.filter((problem) => problem.startsWith('the copy')) : judged, issue.slug).toEqual([]);
    });
  });

  it('reads the issues written before the editor\'s note as plain stories without previews', () => {
    const earlier = FROZEN_CLASSIC_ISSUES.filter((issue) => issue.editorNote === null);
    expect(earlier.map((issue) => issue.slug)).toEqual(['2026-11-01', '2026-11-22']);
    expect(earlier.flatMap((issue) => issue.sections.flatMap((section) => section.items)).every((item) => item.preview === null && item.whyItMatters === null)).toBe(true);
  });

  it('rejects a story published outside the seven days before the issue', () => {
    const base = candidatesFor(ISSUE_TWO);
    const stale = { ...base, candidates: base.candidates.map((candidate, at) => (at === 0 ? { ...candidate, published: '2026-11-07T10:00:00.000Z' } : candidate)) };
    const future = { ...base, candidates: base.candidates.map((candidate, at) => (at === 0 ? { ...candidate, published: '2026-11-16T10:00:00.000Z' } : candidate)) };
    expect(issueProblems(ISSUE_TWO, context(stale)).some((problem) => problem.includes('outside the 7 days'))).toBe(true);
    expect(issueProblems(ISSUE_TWO, context(future)).some((problem) => problem.includes('outside the 7 days'))).toBe(true);
  });

  it('fails a new issue that carries a lead, a section heading or a field of its own', () => {
    expect(shapeProblems(ISSUE_TWO)).toEqual([]);
    expect(shapeProblems({ ...ISSUE_TWO, leadText: 'A word from us.', leadClips: [] })).toEqual(['the issue must have exactly the fields slug, number, date, title, pageTitle, summary, editorNote, sections']);
    const headed = { ...ISSUE_TWO, sections: ISSUE_TWO.sections.map((section) => ({ ...section, heading: 'Golf' })) };
    expect(shapeProblems(headed)).toEqual(['each section must have exactly the fields key, items']);
    const promo = { ...ISSUE_TWO, sections: ISSUE_TWO.sections.map((section) => ({ ...section, items: section.items.map((item) => ({ ...item, storeUrl: 'https://apps.apple.com/app/id1' })) })) };
    expect(shapeProblems(promo)).toEqual(['each item must have exactly the fields headline, body, whyItMatters, sourceLabel, sourceUrl, published, preview']);
    const photo = { ...ISSUE_TWO, sections: ISSUE_TWO.sections.map((section) => ({ ...section, items: section.items.map((item) => ({ ...item, preview: { title: 't', siteName: 's', description: 'd', image: null, photo: 'x' } })) })) };
    expect(shapeProblems(photo)).toEqual(['each preview must have exactly the fields title, siteName, description, image']);
    expect(issueFileProblems({ ...ISSUE_TWO, leadText: 'x' }, ISSUE_TWO, context()).length).toBe(1);
  });

  it('rejects copy that breaks the site\'s copy rules', () => {
    expect(issueProblems({ ...ISSUE_TWO, summary: 'A shot tracer on TV.' }, context())).toContain('the copy puts "shot" before "tracer"');
    expect(issueProblems({ ...ISSUE_TWO, summary: 'Golf meets baseball.' }, context())).toContain('the copy names baseball');
    expect(issueProblems({ ...ISSUE_TWO, summary: 'A laser measures the carry distance.' }, context())).toContain('the copy claims something measures distance');
  });

  it('counts initials and month abbreviations as part of a sentence', () => {
    expect(sentenceCount('J. Smith won on Oct. 3 by two shots. He led all week.')).toBe(2);
  });
});
