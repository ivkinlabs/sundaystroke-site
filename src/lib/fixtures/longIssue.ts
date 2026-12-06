import { DROP_ZONE, GATE_DRILL } from './drawings.ts';
import type { SundayLongIssue } from '../../types/sunday.ts';

export const LONG_ISSUE: SundayLongIssue = {
  format: 'long',
  slug: '2026-12-13',
  number: 4,
  date: 'Sunday 13 December 2026',
  title: 'The Sunday post, issue 4',
  pageTitle: 'A Pond Drop, a Gate Drill & a Playoff in Florida | SundayStroke',
  summary: 'A playoff in Florida, the drop most club golfers get wrong, and a putting gate for your Sunday warm-up.',
  editorNote: null,
  lead: {
    headline: 'A playoff decided by a lay-up',
    paragraphs: [
      'The final pairing reached the 18th tied and both players laid up short of the water.',
      'The winner hit a wedge to four feet and holed the putt.',
    ],
    take: 'Laying up to a number you like is a choice most of us skip on a Saturday medal.',
    source: {
      label: 'Golf Weekly',
      url: 'https://example.com/playoff',
      published: '2026-12-12',
      preview: { title: 'Playoff in Florida', siteName: 'Golf Weekly', description: 'How the final hole was played.', image: 'https://example.com/playoff.jpg' },
    },
  },
  rule: {
    headline: 'Where to drop after the pond',
    reference: 'Rule 17.1d',
    paragraphs: ['Find where the ball last crossed the red line, not where it splashed down.'],
    drawing: DROP_ZONE,
    source: { label: 'The R&A', url: 'https://example.com/rule-17', published: null, preview: null },
  },
  drill: {
    headline: 'The two-tee gate',
    paragraphs: ['Ten putts from six feet show whether the face is square at impact.'],
    steps: ['Push two tees in a putter-head apart.', 'Roll ten putts through the gate.', 'Step back once eight go through clean.'],
    drawing: GATE_DRILL,
  },
  quickHits: [
    { headline: 'Season finale moves', line: 'The tour moves its last event to March.', source: { label: 'Tour News', url: 'https://example.com/finale', published: '2026-12-10', preview: null } },
    { headline: 'New course rating', line: 'A links course gets a higher slope.', source: { label: 'Links Daily', url: 'https://example.com/slope', published: null, preview: null } },
    { headline: 'Disc golf worlds venue', line: 'Next year’s worlds go to Finland.', source: { label: 'Disc Golf Network', url: 'https://example.com/worlds', published: null, preview: null } },
  ],
  events: [
    { name: 'Hero World Challenge', dates: '10 to 13 December', venue: 'Albany, Bahamas', url: 'https://example.com/hero' },
  ],
};
