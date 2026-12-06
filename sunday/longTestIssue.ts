import { SUNDAY_SOURCES } from './sources.ts';
import type { Candidate, CandidateFile } from './types.ts';
import { DROP_ZONE, GATE_DRILL } from '../src/lib/fixtures/drawings.ts';
import type { SundayLongIssue, SundayQuickHit, SundaySource } from '../src/types/sunday.ts';
const SENTENCES: readonly string[] = [
  'The group reached the turn at level par and kept the ball under the wind on the long holes.',
  'Three of the last four holes play into a crosswind, so the leaders hit irons off two of the tees.',
  'A missed green on the short par three cost the overnight leader two shots in five minutes.',
  'The closing stretch rewards a player who keeps the ball on the low side of every hole.',
];

function prose(sentences: number, offset: number = 0): string {
  return Array.from({ length: sentences }, (_, at) => SENTENCES[(at + offset) % SENTENCES.length]).join(' ');
}

function story(label: string, url: string, published: string): SundaySource {
  return { label, url, published, preview: null };
}

function hit(headline: string, label: string, url: string, published: string, line: string = prose(1, 1)): SundayQuickHit {
  return { headline, line, source: story(label, url, published) };
}

function sectionOf(label: string): Candidate['section'] {
  const source = SUNDAY_SOURCES.find((feed) => feed.name === label);
  if (source === undefined) throw new Error(`${label} is not a Sunday feed`);
  return source.section;
}

export function longCandidatesFor(issue: SundayLongIssue): CandidateFile {
  const sources = [issue.lead.source, ...issue.quickHits.map((hit) => hit.source)];
  const candidates: Candidate[] = sources.map((source) => ({
    title: `The feed title for ${source.url}`,
    link: source.url,
    published: `${source.published ?? issue.slug}T08:00:00.000Z`,
    excerpt: 'The feed excerpt for this story.',
    sourceName: source.label,
    section: sectionOf(source.label),
  }));
  return { issueDate: issue.slug, collectedAt: `${issue.slug}T07:00:00.000Z`, since: `${issue.slug}T00:00:00.000Z`, candidates, failures: [] };
}

export const LONG_DRAFT: SundayLongIssue = {
  format: 'long',
  slug: '2026-12-13',
  number: 4,
  date: 'Sunday 13 December 2026',
  title: 'The Sunday post, issue 4',
  pageTitle: 'A Florida Playoff, a Pond Drop and a Putting Gate | SundayStroke',
  summary: 'A playoff in Florida, the pond drop most club golfers get wrong, and a putting gate for Sunday.',
  editorNote: null,
  lead: {
    headline: 'A playoff decided by a lay-up',
    paragraphs: [prose(7), prose(7, 1), prose(6, 2)],
    take: prose(3, 3),
    source: story('BBC Sport', 'https://www.bbc.co.uk/sport/golf/1', '2026-12-12'),
  },
  rule: {
    headline: 'Where to drop after the pond',
    reference: 'Rule 17.1d',
    paragraphs: [prose(5), prose(5, 2)],
    drawing: DROP_ZONE,
    source: { label: 'The R&A', url: 'https://www.randa.org/rog/2023/rules/the-rules-of-golf/rule-17', published: null, preview: null },
  },
  drill: {
    headline: 'The two-tee gate',
    paragraphs: [prose(3), prose(2, 1)],
    steps: ['Push two tees into the green a putter head apart.', 'Roll ten putts through the gate from six feet.', 'Move back one step after eight go through clean.'],
    drawing: GATE_DRILL,
  },
  quickHits: [
    hit('Season finale moves', 'GOLF.com', 'https://golf.com/news/finale/', '2026-12-10'),
    hit('A new slope for the links', 'Golf Monthly', 'https://www.golfmonthly.com/news/slope', '2026-12-09'),
    hit('Worlds dates set', 'PDGA', 'https://www.pdga.com/news/1', '2026-12-11', 'The PDGA set new dates for the disc golf world championships so they no longer clash with two other events.'),
    hit('A captain named', 'ESPN', 'https://www.espn.com/golf/story/1', '2026-12-08'),
  ],
  events: [{ name: 'Hero World Challenge', dates: '10 to 13 December', venue: 'Albany, Bahamas', url: 'https://www.pgatour.com/tournaments/hero' }],
};
