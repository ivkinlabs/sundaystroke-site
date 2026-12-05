import { isNews, issueParts } from './parts.ts';
import type { Candidate, CandidateFile } from './types.ts';
import type { SundayIssue, SundayLongIssue } from '../src/types/sunday.ts';

interface StoryFacts {
  headline: string;
  sourceUrl: string;
  sourceLabel: string;
  published: string | null;
  section: Candidate['section'];
}

function stories(issue: SundayIssue): readonly StoryFacts[] {
  if (issue.format === 'long') return issueParts(issue).filter(isNews);
  return issue.sections.flatMap((section) => section.items.map((item) => ({ ...item, section: section.key })));
}

export function candidatesFor(issue: SundayIssue): CandidateFile {
  const candidates: Candidate[] = stories(issue).map((story) => ({
    title: `The ${story.sourceLabel} report`,
    link: story.sourceUrl,
    published: `${story.published ?? issue.slug}T08:00:00.000Z`,
    excerpt: 'The feed excerpt for this story.',
    sourceName: story.sourceLabel,
    section: story.section,
  }));
  return { issueDate: issue.slug, collectedAt: `${issue.slug}T07:00:00.000Z`, since: `${issue.slug}T00:00:00.000Z`, candidates, failures: [] };
}

export const LONG_ISSUE: SundayLongIssue = {
  slug: '2026-12-06',
  number: 4,
  date: 'Sunday 6 December 2026',
  title: 'The Sunday post, issue 4',
  pageTitle: 'Smith Wins at Lakeside, Loose Twigs in Bunkers & a Putting Ladder | SundayStroke',
  summary: 'Smith closes with 63 at Lakeside, what you may move in a bunker, and a ten-minute drill for long putts.',
  format: 'long',
  lead: {
    headline: 'Smith wins at Lakeside after a closing 63',
    body: 'Tom Smith began the final round of the Lakeside Classic three shots behind and finished it two clear. His closing 63 was the best score of the week by two, and he made seven birdies without a bogey. Four of those birdies came on the par fives, where he reached three of the four greens in two.\n\nIt was his first title after four seasons of near misses. He had finished second twice this year, both times after leading with nine holes to play. On Sunday the pattern turned around. He was level par through six, then holed a long putt on the 7th and picked up shots on four of the next six holes.\n\nJones, who led by three overnight, struggled with the wind on the back nine. She found water at the 15th, made a double bogey and never caught up. A birdie at the last gave her second place on her own, and she stays top of the season standings with two events left.\n\nSmith said afterwards that he stopped looking at the leaderboards after the turn. His caddie kept the scores to himself and gave him one target for each tee shot. The course played firm all week, and the tournament director said the greens ran at their fastest on Sunday afternoon. Only two other players broke 66 on the final day. The wind picked up after lunch, and the field averaged a little over 72 on Sunday, more than a shot higher than on Saturday.\n\nThe win moves Smith into the top ten of the season list and gets him into next month\'s championship at Hillcrest, where he missed the cut a year ago. He plans to play both events before it and then take a week off at home.',
    take: 'Most of us have played a round where a good front nine falls apart once we start adding up the card. Smith handed the scoring to someone else and picked one target for every tee shot. At your club, try it in the next medal: let your partner keep your score, write nothing down until the 18th green, and spend the walk between shots on the next target instead of the total.',
    sourceLabel: 'Sky Sports',
    sourceUrl: 'https://www.skysports.com/golf/news/1',
    published: '2026-12-01',
    preview: { title: 'Smith charges to first title', siteName: 'Sky Sports', description: 'A closing 63 settles it.', image: 'https://e0.365dm.com/26/12/1.jpg' },
  },
  rule: {
    headline: 'You may clear loose twigs from a bunker',
    rule: 'Rule 12.2',
    body: 'Since 2019 you may move leaves, twigs and loose stones in a bunker before you play, as long as your ball does not move. Plenty of club golfers still play around them because the old rule said no, and they give away strokes for nothing.\n\nYou still may not touch the sand to test it. That means no grounding the club right behind the ball, no practice swing that brushes the sand and no touching it on the backswing. Each of those costs two strokes in stroke play, or the hole in match play.\n\nYou can lean on a rake, lay a spare club in the sand and smooth the bunker to care for the course. If your ball moves while you lift a twig, put it back and add one penalty stroke. The diagram shows what you may lift and where your club has to stay clear of the sand.',
    diagram: {
      alt: 'A ball in a greenside bunker with a twig beside it, an arrow lifting the twig away, and a marked zone behind the ball where the club must not touch the sand.',
      caption: 'Lift the twig before you play, but keep the club off the sand behind the ball.',
      shapes: [
        { kind: 'area', surface: 'green', points: [[250, 30], [380, 40], [390, 150], [270, 170], [235, 100]] },
        { kind: 'area', surface: 'bunker', points: [[60, 110], [210, 95], [240, 170], [120, 215], [50, 180]] },
        { kind: 'mark', mark: 'flag', at: [330, 90] },
        { kind: 'mark', mark: 'ball', at: [140, 160] },
        { kind: 'mark', mark: 'peg', at: [175, 172] },
        { kind: 'line', style: 'roll', arrow: true, points: [[165, 175], [190, 200], [230, 215]] },
        { kind: 'line', style: 'aim', arrow: false, points: [[110, 150], [125, 175], [100, 185], [95, 160]] },
        { kind: 'label', at: [235, 225], text: 'Lift the twig' },
        { kind: 'label', at: [20, 80], text: 'No club on the sand' },
      ],
    },
    sourceLabel: 'R&A',
    sourceUrl: 'https://www.randa.org/en/rog/the-rules-of-golf/rule-12',
  },
  drill: {
    headline: 'The ladder drill for long putts',
    body: 'Most three-putts start with a first putt that finishes six feet away, so pace matters more than line from long range. This drill trains your feel for pace on a practice green in about ten minutes, and you can do it before a Sunday round.\n\nYou need four tees and three balls. Push the tees in at 10, 20, 30 and 40 feet from a hole, all on one line, so the distances step up like the rungs of a ladder. Each ball has to stop past the tee you aim at and short of the next one.',
    steps: [
      'Putt one ball to each tee, starting with the nearest and working out to the farthest.',
      'Count a putt only if it stops past its tee and short of the next one.',
      'If a ball rolls past the next tee, start the ladder again from the first tee.',
      'Finish when all four putts in a row pass, then try it from the far end.',
    ],
    drawing: {
      alt: 'A practice green with a hole, four tees pushed in at ten, twenty, thirty and forty feet on one line, and a ball rolling just past the second tee.',
      caption: 'Four tees on one line, ten feet apart. Each putt stops between its tee and the next.',
      shapes: [
        { kind: 'area', surface: 'green', points: [[20, 40], [380, 30], [390, 200], [30, 215]] },
        { kind: 'mark', mark: 'flag', at: [60, 120] },
        { kind: 'mark', mark: 'peg', at: [130, 120] },
        { kind: 'mark', mark: 'peg', at: [200, 120] },
        { kind: 'mark', mark: 'peg', at: [270, 120] },
        { kind: 'mark', mark: 'peg', at: [340, 120] },
        { kind: 'mark', mark: 'ball', at: [185, 118] },
        { kind: 'line', style: 'roll', arrow: true, points: [[60, 150], [120, 140], [180, 135]] },
        { kind: 'line', style: 'measure', arrow: false, points: [[60, 180], [340, 180]] },
        { kind: 'label', at: [120, 100], text: '10 ft' },
        { kind: 'label', at: [330, 100], text: '40 ft' },
      ],
    },
    sourceLabel: 'GOLF.com',
    sourceUrl: 'https://golf.com/instruction/putting/ladder-drill/',
  },
  quickHits: [
    {
      section: 'golf',
      headline: 'A shot clock at qualifying school',
      body: 'Players at next month\'s qualifying school will have 40 seconds for most strokes, with an extra 10 for the first player in a group. Officials will time every group on the front nine and warn a player once before any penalty. The tour says it will decide after the event whether to use the clock elsewhere next season.',
      sourceLabel: 'BBC Sport',
      sourceUrl: 'https://www.bbc.co.uk/sport/golf/2',
      published: '2026-12-02',
      preview: null,
    },
    {
      section: 'golf',
      headline: 'County unions back winter scores',
      body: 'Three county unions asked their clubs to keep counting rounds for handicaps through the winter, with preferred lies on closely mown areas. Clubs that stop qualifying golf from November lose about a third of their scores for the year, the unions said, which makes handicaps slow to move in spring.',
      sourceLabel: 'National Club Golfer',
      sourceUrl: 'https://www.nationalclubgolfer.com/news/winter-scores/',
      published: '2026-12-03',
      preview: null,
    },
    {
      section: 'tracer',
      headline: 'Pro Worlds get new dates',
      body: 'The PDGA moved next year\'s Pro Worlds so it no longer clashes with two other big events in the same month. Players who have already booked travel can change their plans without a fee. The venue stays the same, and registration opens on the date set earlier in the season.',
      sourceLabel: 'PDGA',
      sourceUrl: 'https://www.pdga.com/news/2',
      published: '2026-12-02',
      preview: null,
    },
  ],
};
