import { sitePath } from '../utils/paths';
import type {
  Clip,
  FigureRow,
  FiguresBlock,
  LinkedBlock,
  MarkedScreenshot,
  MovedGuide,
  ParagraphBlock,
  ScreenMark,
  ScreenshotBlock,
  StepsBlock,
  SubheadingBlock,
  TipsBlock,
  Tutorial,
  TutorialCategory,
  TutorialCategoryGroup,
  TutorialImage,
  TutorialLink,
  TutorialSetting,
  WorkedTutorial,
} from '../types/tutorial';

export const TUTORIALS_PUBLISHED: string = '29 October 2026';
export const TUTORIALS_UPDATED: string = '5 December 2026';

function p(text: string): ParagraphBlock {
  return { kind: 'paragraph', text };
}

function sub(text: string): SubheadingBlock {
  return { kind: 'subheading', text };
}

function steps(items: readonly string[]): StepsBlock {
  return { kind: 'steps', items };
}

function tips(items: readonly string[]): TipsBlock {
  return { kind: 'tips', items };
}

function linked(before: string, link: TutorialLink, after: string): LinkedBlock {
  return { kind: 'linked', before, link, after };
}

function figures(rows: readonly FigureRow[]): FiguresBlock {
  return { kind: 'figures', rows };
}

function mark(x: number, y: number, label: string): ScreenMark {
  return { x, y, label };
}

function screenshot(image: TutorialImage, caption: string, marks: readonly ScreenMark[]): ScreenshotBlock {
  const shot: MarkedScreenshot = { image, caption, marks };
  return { kind: 'screenshot', shot };
}

function learnImage(name: string, alt: string, width: number, height: number): TutorialImage {
  return { src: `/media/learn/${name}.jpg`, alt, width, height };
}

function phoneCapture(name: string, alt: string): TutorialImage {
  return learnImage(name, alt, 540, 1173);
}

function editingFrame(name: string, alt: string): TutorialImage {
  return learnImage(name, alt, 540, 869);
}

const TRACER_LINK: TutorialLink = { href: sitePath('/tracer/'), label: 'SundayStroke Tracer for golf' };
const DISC_LINK: TutorialLink = { href: sitePath('/tracer/disc-golf/'), label: 'SundayStroke Tracer for disc golf' };
const MANUAL_LINK: TutorialLink = { href: sitePath('/manual-tracing'), label: 'manual tracing reference' };
const FIX_LINK: TutorialLink = { href: sitePath('/learn/fix-a-trace-by-hand/'), label: 'fix a tracer line by hand' };

const DISC_AFTER: Clip = { src: '/media/learn/disc-golf-result.mp4', poster: '/media/learn/disc-golf-result.jpg', label: 'The traced disc flight' };
const DISC_EDITING: Clip = { src: '/media/learn/disc-golf-editing.mp4', poster: '/media/learn/disc-golf-editing.jpg', label: 'Editing: key points placed along a Free curve line' };

const STABILIZATION: TutorialSetting = {
  name: 'Stabilization',
  value: 'Smart, Fast or Off',
  when: 'If the camera was still, turning it off speeds things up. If the line jumps suddenly, try changing from Smart to Fast.',
};

const GOLF: WorkedTutorial = {
  slug: 'film-a-golf-ball-flight',
  shape: 'worked',
  category: 'golf',
  title: 'How to trace a golf shot on an iPhone video',
  pageTitle: 'How to Trace a Golf Shot on iPhone Video · SundayStroke',
  description: 'Trace a golf ball on iPhone: set the strike frame, let Tracer follow the ball, check the landing, pick a line and add the carry. Worked on a real 247-yard drive.',
  summary: 'Set the strike frame, let Tracer follow the ball, check the landing, add the carry and save.',
  answer: [
    'Open Tracer, tap Trace a shot and pick your swing from Photos. Set the frame where the club meets the ball and Tracer follows the ball into the air. Check where it lands, pick a line, type the carry if you know it, and save to Photos.',
    'The two clips are the same drive: as it came off the phone, then traced in Tracer.',
  ],
  clips: {
    before: { src: '/media/learn/golf-original.mp4', poster: '/media/learn/golf-original.jpg', label: 'Before: the raw swing, 10 seconds' },
    after: { src: '/media/learn/golf-result.mp4', poster: '/media/learn/golf-result.jpg', label: 'After: the flight traced in Tracer' },
  },
  sections: [
    {
      heading: 'The example drive in numbers',
      blocks: [
        figures([
          { label: 'Clip', value: '10 seconds at 30 frames a second, filmed from behind the golfer' },
          { label: 'Strike', value: 'Frame 6, 0.2 seconds in' },
          { label: 'Landing', value: '5.6 seconds in, on the fairway' },
          { label: 'Carry typed in', value: '247 yards' },
        ]),
        p('The ball is in the air for 5.4 seconds, and that is the part Tracer draws. The 247 came from the golfer. Tracer shows the number you type and does not work out how far the ball went.'),
      ],
    },
    {
      heading: 'Step 1: pick the clip and the strike',
      blocks: [
        steps([
          'In Settings, check that Shot type says Golf.',
          'On the home screen, tap Trace a shot and pick the swing from Photos.',
          'On the Impact frame screen, drag the timeline to the frame where the club meets the ball. On the example drive that is frame 6.',
          'Tap Next.',
        ]),
        p('A start a few frames late cuts the launch off the line. When in doubt, pick the earlier frame.'),
      ],
    },
    {
      heading: 'Step 2: let Tracer follow the ball',
      blocks: [
        p('Tracking takes a few seconds. While it runs, the bar at the bottom says Tracking ball and counts up to 100%. If it loses the ball, the app offers Change impact frame, Try again and Draw by hand.'),
        linked('When the line comes out wrong, see how to ', FIX_LINK, '.'),
      ],
    },
    {
      heading: 'Step 3: check where the ball lands',
      blocks: [
        screenshot(
          phoneCapture(
            'golf-step-landing',
            'Tracer trajectory step on a range drive at dusk: a pink line, the landing pin, 3.2 s on the timeline and the Start, Landing and Camera tilt tools',
          ),
          'The landing check on a range drive at dusk. This ball comes down 3.2 seconds after the strike.',
          [
            mark(58, 39, 'The landing pin. Drag it onto the spot where the ball comes down.'),
            mark(39, 87, 'The landing time on the timeline: 3.2 s.'),
            mark(50, 95, 'The Landing tool, between Start and Camera tilt.'),
            mark(92, 94, 'Next, once the line sits on the ball.'),
          ],
        ),
        p('The trajectory step shows the whole line. Tap Landing, drag the pin to where the ball lands and scrub the timeline to the frame it lands on. On the example drive that is 5.6 seconds.'),
      ],
    },
    {
      heading: 'Step 4: pick a line',
      blocks: [
        screenshot(
          phoneCapture('golf-step-style', 'Tracer Style sheet over the example drive with eleven line looks, Floodlit selected'),
          'The Style sheet on the example drive.',
          [mark(11, 87, 'Floodlit, the look picked here.'), mark(11, 94, 'Single colors, such as Volt, Flare, White, Gold and Lime.'), mark(93, 81.5, 'The check closes the sheet.')],
        ),
        p('Next opens the effects editor. The tool strip under the clip has Style, Landing, Line, Motion, Distance and Segments. Style holds the looks: Floodlit, gradients and single colors, with a Custom gradient of any two colors as the last tile.'),
        p('Against a blue sky, Floodlit and Gold read best. Against gray cloud, pick Volt or Flare. Line sets the width, how long the line stays after the landing, and the tail. Motion adds a wave or electricity.'),
      ],
    },
    {
      heading: 'Step 5: add the carry',
      blocks: [
        screenshot(
          phoneCapture('golf-step-distance', 'The example drive with a 247 YD distance tag, a gold line and the landing marked at 5.6 s'),
          'The example drive with its carry on screen.',
          [mark(31, 38, 'The distance tag: 247 YD.'), mark(62, 51, 'The landing, tagged at 5.6 s.'), mark(75, 80, 'Distance in the tool strip.')],
        ),
        steps([
          'Tap Distance. The Flight distance editor opens.',
          'Type the number. The example uses 247.',
          'Pick yards or meters with the Units switch.',
          'Tap Set. Clear takes the tag off again.',
        ]),
        p('Use a yardage you trust: a rangefinder or the yardage marker on the course. The distance tag is part of Premium.'),
      ],
    },
    {
      heading: 'Step 6: save it',
      blocks: [
        screenshot(
          phoneCapture('golf-step-saved', 'The traced drive saved in Photos, with a cyan line and the Photos share button'),
          'The saved drive in Photos.',
          [mark(12, 82, 'The saved video plays in Photos.'), mark(12, 94.5, 'Share it from here, or from Tracer before you leave.')],
        ),
        p('Tap Export, then Save to put the video in Photos, or Share to send it on. The free version saves one video a week, with a small watermark and an end card.'),
      ],
    },
    {
      heading: 'Film the next one so it traces first time',
      blocks: [
        tips([
          'Stand 10 to 12 feet (3 to 4 meters) behind the golfer and a step to the side, so the body does not hide the ball at the strike.',
          'Hold the phone at hip to chest height and leave the top two thirds of the picture for sky.',
          'Use the 1x lens. The 0.5x lens makes the ball tiny, and zoom softens it.',
          'Touch and hold on the golfer before you record to lock focus and exposure.',
          'Start recording a couple of seconds before the swing and stop after the ball lands.',
          'Trees or a hill behind the early flight help. A white ball against pale gray cloud is the hardest case.',
        ]),
      ],
    },
    {
      heading: 'No tripod? Hold the phone',
      blocks: [
        p('Hold the phone in both hands with your elbows in, or lean it on a bag. When the camera moves, Tracer keeps the line on the flight.'),
        p('Settings has Stabilization: Smart, Fast or Off. Off is quickest when the phone sat still. If the line jumps on a handheld clip, try Fast.'),
      ],
    },
  ],
  faqs: [
    { question: 'Does it work on irons, wedges and chips?', answer: 'Yes. Any golf ball in the air traces the same way. On a chip, stand closer so the ball stays big in the picture.' },
    { question: 'What about a putt?', answer: 'A putt rolls on the green instead of flying, so you draw its line by hand through a few points. The disc golf guide has the steps for a putt too.' },
  ],
  relatedSlugs: ['fix-a-trace-by-hand', 'film-a-disc-flight'],
  productLink: TRACER_LINK,
};

const DISC: WorkedTutorial = {
  slug: 'film-a-disc-flight',
  shape: 'worked',
  category: 'disc-golf',
  title: 'How to trace a disc golf throw or a putt on iPhone',
  pageTitle: 'How to Trace a Disc Golf Throw on iPhone · SundayStroke',
  description: 'Trace a disc golf drive or putt on iPhone in Any sport mode: put key points at the release, the climb, the top of the arc and the landing. Worked on a real lake throw.',
  summary: 'Switch to Any sport, put key points along the flight, set the line and save.',
  answer: [
    'In Settings, set Shot type to Any sport, then tap Trace a shot and pick the throw. Set the start frame at the release. Scroll the timeline and drop key points on the disc at the release, on the climb, at the top of the arc and where it lands. Tracer draws a smooth line through them.',
    'Every step uses the lake throw in these two clips: the throw as filmed, then the traced flight.',
  ],
  clips: {
    before: { src: '/media/learn/disc-golf-original.mp4', poster: '/media/learn/disc-golf-original.jpg', label: 'Before: the raw throw, 3.6 seconds' },
    after: { src: '/media/learn/disc-golf-result.mp4', poster: '/media/learn/disc-golf-result.jpg', label: 'After: the flight traced in Tracer' },
  },
  sections: [
    {
      heading: 'The example throw in numbers',
      blocks: [
        figures([
          { label: 'Clip', value: '3.6 seconds, 109 frames, filmed from behind the thrower across a lake' },
          { label: 'Key points', value: 'At the release, on the climb, at the top of the arc and at the landing by the hut' },
          { label: 'Line', value: 'Width 92, Fade 2.0 s, Depth 1, Tail 20%' },
        ]),
        p('Golf mode looks for a golf ball, so a disc goes through Any sport, where the line runs through key points that you place or that Track Disc places for you. A clean arc like this one needs few points. A throw that turns or fades late needs one more point at each change of direction.'),
      ],
    },
    {
      heading: 'Step 1: switch to Any sport and set the start',
      blocks: [
        steps([
          'Open Settings, tap Shot type and pick Any sport. It stays that way until you change it back.',
          'On the home screen, tap Trace a shot and pick the throw from Photos.',
          'On the Start frame screen, drag to the frame where the disc leaves the hand, then tap Next.',
        ]),
      ],
    },
    {
      heading: 'Step 2: mark the release',
      blocks: [
        screenshot(
          editingFrame('disc-step-release', 'The lake throw in Tracer right after release, the cursor on the disc and the first red line'),
          'The lake throw a moment after the release.',
          [
            mark(55.5, 26, 'The cursor on the disc. Drag it there.'),
            mark(50, 77.3, 'The hint: scroll the timeline and move the cursor to add key points.'),
            mark(50, 85, 'Each key point shows as a yellow dot on the timeline.'),
          ],
        ),
        p('Scroll the timeline to a frame and drag the cursor onto the disc. That places a key point at that frame.'),
        p('A faster start: with the cursor on the disc at the release, tap Track Disc, then Start tracking, and Tracer follows the disc and adds the key points for you. When it says Tracking finished, trim any wrong detections on the timeline and add points to finish the curve. If tracking stops before the landing, carry on by hand with the steps below. On a gray sky or a busy treeline, placing the points yourself is often quicker.'),
      ],
    },
    {
      heading: 'Step 3: follow the climb',
      blocks: [
        screenshot(
          editingFrame('disc-step-follow', 'The cursor on the disc higher in the sky, the red line trailing back toward the thrower'),
          'Half a second later, on the way up.',
          [mark(60, 27.2, 'The cursor on the disc, higher and farther left.'), mark(86, 46.7, 'The line drawn so far, back to the release.')],
        ),
        p('Scroll forward a few frames and move the cursor onto the disc again. The line grows behind it. On the example the disc climbs to the left over the water.'),
      ],
    },
    {
      heading: 'Step 4: catch the top of the arc',
      blocks: [
        screenshot(
          editingFrame('disc-step-apex', 'The disc flight arc with its peak drawn and the cursor a little past the top'),
          'A moment after the highest point.',
          [mark(47, 32.8, 'The cursor a little past the top.'), mark(60, 27.7, 'The top of the arc.')],
        ),
        p('Put a point where the disc stops climbing. Skip it and the arc comes out flat.'),
      ],
    },
    {
      heading: 'Step 5: set the landing',
      blocks: [
        screenshot(
          editingFrame('disc-step-landing', 'The whole disc flight drawn as an arc, the cursor at the landing next to a hut across the lake'),
          'The last point, where the disc comes down.',
          [mark(37, 45, 'The cursor where the disc lands, by the hut.'), mark(50, 85, 'The key point at this frame on the timeline.')],
        ),
        p('The last point goes where the disc lands or leaves the picture. Play it back. If the line drifts off the disc anywhere, scroll there and drag the cursor back onto it.'),
      ],
    },
    {
      heading: 'Step 6: set the line and save',
      blocks: [
        screenshot(
          phoneCapture('disc-step-line', 'Tracer Line sheet over the lake throw: Width 92, Fade 2.0 s, Depth 1, Tail 20%'),
          'The Line sheet with the example settings.',
          [mark(89, 79.4, 'Width 92.'), mark(89, 84.4, 'Fade 2.0 s: how long the line stays after the landing.'), mark(89, 94.5, 'Tail 20%.')],
        ),
        p('Tap Next, then Line. Width 92 keeps the line readable on a phone screen across a whole lake. Pick a color in Style, then tap Export and Save. The tail and most Style looks are part of Premium.'),
      ],
    },
    {
      heading: 'Drives, approaches and putts',
      blocks: [
        tips([
          'Drives: film from 10 to 15 feet (3 to 5 meters) behind the tee pad, a step to the side of the run-up.',
          'Approaches: film from the side and far enough back that the whole arc fits in the picture.',
          'Putts: film from behind the thrower or beside the basket, with the release and the chains in the picture. Two or three points cover a putt.',
          'Filming yourself: lean the phone on your bag behind the tee pad, start recording, then throw. Use the 1x lens and a bright disc. Orange, pink and yellow stand out against trees, and white disappears against cloud.',
        ]),
        sub('A golf putt on the green'),
        steps([
          'Set Shot type to Any sport, since a putt never leaves the ground.',
          'Film from behind the ball, low, with the hole in the picture.',
          'Put a key point on the ball at the strike, one where the break starts and one where the ball stops or drops.',
          'Set Fade to about 1 second so the line clears soon after the ball drops.',
        ]),
      ],
    },
  ],
  faqs: [
    { question: 'Why not use Golf mode for a disc?', answer: 'Any sport draws the line through key points, so it works for discs, putts and anything else that flies or rolls.' },
  ],
  relatedSlugs: ['fix-a-trace-by-hand', 'film-a-golf-ball-flight'],
  productLink: DISC_LINK,
};

export const TUTORIAL_GROUPS: readonly TutorialCategoryGroup[] = [
  {
    category: 'golf',
    heading: 'Golf: start with your first golf video',
    intro: 'Tracer follows a golf ball on its own from the frame where the club meets it. Start here if you have a swing on your phone.',
  },
  {
    category: 'disc-golf',
    heading: 'Disc golf: trace a disc flight',
    intro: 'Discs use Free curve. Select the disc at release and Tracer can follow it, then you add or move key points wherever the line needs help.',
  },
  {
    category: 'editing',
    heading: 'Editing: fix and finish a trace',
    intro: 'These guides work on a trace you have already made, in either mode: repair a line that drifts and hide the line behind trees.',
  },
];

export const TUTORIALS: readonly Tutorial[] = [
  GOLF,
  DISC,
  {
    slug: 'fix-a-trace-by-hand',
    shape: 'classic',
    category: 'editing',
    title: 'Fix a missing or drifting tracer line',
    pageTitle: 'Fix a Missing or Drifting Tracer Line · SundayStroke',
    description: 'Repair a golf or disc trace that misses the flight. Adjust the arc, landing point or key points, trim wrong tracking, and review the line where the camera moves.',
    summary: 'Repair the arc, landing point or key points, and trim wrong tracking.',
    intro: [
      'When a trace misses the flight, start with the part that is wrong: the golf arc, landing point or Free curve key points. It may be a landing point in the wrong place, a line that slipped as the camera moved, or a few frames where Tracer followed something else.',
      'This guide starts with the symptom you can see, explains the likely cause, and shows the repair for both modes. The clips show key points being placed by hand on a disc throw, and the finished line.',
    ],
    hero: null,
    clips: [DISC_EDITING, DISC_AFTER],
    sections: [
      {
        heading: 'Identify what went wrong',
        blocks: [
          p('Play the trace back once at normal speed and once while scrubbing slowly. Most problems fall into one of three groups, and each has a different fix.'),
          sub('Tracking follows the wrong object'),
          p('The line jumps sideways or suddenly heads somewhere the ball or disc never went. Something crossed the flight: another ball on the range, a bird, a flag or a player. Fix it by trimming the track, below.'),
          sub('The line drifts when the camera moves'),
          p('If the line slips as the camera moves, camera movement may be contributing to the error. Check whether the line still follows the visible ball or disc, then adjust the golf arc and landing point or the Free curve key points as needed. If the line jumps suddenly, try changing stabilization from Smart to Fast in Settings.'),
          sub('Part of the flight is missing'),
          p('The line stops early or never starts. The ball was lost against the sky, hidden by a tree, or too small and fast for those frames. Fill the gap with the landing point and arc in Trace golf, or with key points in Free curve.'),
        ],
      },
      {
        heading: 'Correct a golf arc and landing point',
        blocks: [
          p('In Trace golf you rarely need to start over. Two handles shape the whole line.'),
          steps([
            'Scroll the timeline to the frame where the ball lands and move the landing point onto it.',
            'Drag the diamond on the curve to raise, lower or bend the arc until it sits on the ball through the flight.',
            'If automatic tracking missed the ball entirely, choose to trace manually: place the start point on the ball, and Tracer draws a rough curve for you to shape with the landing point and diamond.',
            'Tap Preview and check the line against the ball from start to finish.',
          ]),
        ],
      },
      {
        heading: 'Repair a Free curve trace with key points',
        blocks: [
          p('Free curve draws a smooth line through key points. When it drifts, you add or move a point where it went wrong rather than redrawing everything.'),
          steps([
            'Scroll the timeline to the first frame where the line leaves the ball or disc.',
            'Zoom in with two fingers and move the cursor onto the ball or disc to add a key point there.',
            'Move forward to the next place it drifts and repeat. Points matter most where the flight bends.',
            'If a point is in the wrong place, move it rather than adding another right next to it.',
          ]),
          p('Start with the points where the line clearly leaves the ball or disc. Add others only where the line needs them.'),
        ],
      },
      {
        heading: 'Trim unwanted tracking',
        blocks: [
          p('When tracking picked up something that is not your ball or disc, resize the track in the timeline so it ends before the wrong object appears. Then finish the line with the landing point in Trace golf or a few key points in Free curve. Trimming is quicker than fighting a track that is following the wrong thing.'),
        ],
      },
      {
        heading: 'Preview the repaired section before saving',
        blocks: [
          p('Tap Preview and watch the part you repaired at least twice. Check that the line grows with the ball rather than ahead of it, that it does not wobble between points, and that it ends where the ball or disc lands. Then save to Photos.'),
          linked('For every button and gesture in both modes, see the full ', MANUAL_LINK, '.'),
        ],
      },
    ],
    settings: [
      { name: 'Mode', value: 'The mode the trace was made in', when: 'Repair a golf trace with the landing point and arc; repair a disc or putt trace with Free curve key points.' },
      STABILIZATION,
      { name: 'Key points', value: 'A few to start', when: 'Add more only where the line departs from the visible flight.' },
    ],
    troubleshooting: [
      {
        problem: 'The line wobbles between points',
        cause: 'Two key points may sit very close together.',
        fix: 'Move one of them so the points are spread along the flight.',
      },
      {
        problem: 'The line runs ahead of the ball',
        cause: 'A point is placed on the right spot but on the wrong frame.',
        fix: 'Scroll to the frame where the ball is really at that spot and move the point there.',
      },
      {
        problem: 'The line jumps when the camera pans',
        cause: 'Camera movement may have displaced the line.',
        fix: 'If stabilization is off, turn it on in Settings. If the line jumps with Smart, try Fast, and preview again.',
      },
      {
        problem: 'The ball cannot be seen in part of the clip',
        cause: 'The ball is not visible in those frames at all.',
        fix: 'Use the visible flight before and after the gap to guide a manual correction. The hidden section is an estimate. If the ball never reappears, avoid presenting an invented landing as observed flight.',
      },
    ],
    faqs: [
      { question: 'Do I have to start again?', answer: 'Usually not. Correct the existing arc, landing point or Free curve points first, in the mode your project is in.' },
      { question: 'Why does my golf ball trace stop in the wrong place?', answer: 'Tracking lost the ball or followed something else near the end. Move the landing point to where the ball really lands.' },
      { question: 'Can I switch a golf trace to Free curve?', answer: 'Free curve is a separate mode you start from the home screen. Open the same video there if you want to draw the flight with key points instead.' },
      { question: 'Which stabilization setting should I use?', answer: 'If the camera was still, you can speed things up by turning stabilization off. If the line is jumping suddenly, try changing from Smart to Fast.' },
    ],
    relatedSlugs: ['film-a-golf-ball-flight', 'film-a-disc-flight', 'trace-behind-trees'],
    productLink: TRACER_LINK,
  },
  {
    slug: 'trace-behind-trees',
    shape: 'classic',
    category: 'editing',
    title: 'How to show a ball or disc flight behind trees',
    pageTitle: 'Show a Tracer Line Behind Trees and Obstacles · SundayStroke',
    description: 'Hide part of your flight line behind trees, poles and players with Color segments, and how to handle the frames the camera could not see.',
    summary: 'Hide the line behind an obstacle and handle the unseen part.',
    intro: [
      'A flight line drawn straight across a tree looks wrong. The eye knows the ball went behind the branches, so a line painted over them breaks the effect. In SundayStroke Tracer Premium, Style > Color segments with the clear style makes a section of the line transparent, to show the flight behind trees, poles and people.',
      'This guide covers when to use it, how to get it right, and the honest limit: the camera never saw the ball behind the tree, so any line through that part is an estimate.',
    ],
    hero: null,
    clips: [DISC_AFTER],
    sections: [
      {
        heading: 'When the flight goes behind something',
        blocks: [
          p('Three situations come up again and again:'),
          tips([
            'Disc golf drives through a wooded fairway, where the disc passes behind trunks and branches.',
            'Golf shots that curve round or over a tree line, filmed from behind the golfer.',
            'Anything with a person, flagstick, pole or net between the camera and part of the flight.',
          ]),
          p('In each case the clip looks best when the obstacle stays in front of the line for the frames where it was really in front of the ball.'),
        ],
      },
      {
        heading: 'Trace the visible flight first',
        blocks: [
          p('Get the line right where you can see the ball or disc before dealing with the hidden part.'),
          steps([
            'Trace the shot in Trace golf, or the throw in Free curve.',
            'Make sure the line meets the ball or disc where it goes behind the obstacle and where it comes out again. In Free curve, place a key point on each of those two frames.',
            'Shape the line between those two points so it follows a believable path: the same curve the flight had before and after.',
            'Preview and check the line joins up smoothly on both sides of the obstacle.',
          ]),
        ],
      },
      {
        heading: 'Keep the obstacle in front of the line',
        blocks: [
          p('With the line in place, open Style, tap Color segments, mark the section that passes behind the obstacle and give it the clear style, so that part of the line turns transparent. The tree or pole then appears in front, and the line picks up again on the other side.'),
          tips([
            'Start the hidden section exactly where the ball goes behind the obstacle, and end it where it comes out. A few frames off and the line pops out of the trunk.',
            'Scrub through those frames slowly to check the edges.',
            'For a thin branch or a pole, a short transparent section reads better than a long one.',
            'For a whole stand of trees, hiding the line in that section and letting it reappear past the trees tells the story clearly.',
          ]),
        ],
      },
      {
        heading: 'What the camera could not see',
        blocks: [
          p('The camera does not show the flight while the ball or disc is hidden. It may curve, strike a branch or deflect out of view, so a smooth join between the visible sections is only an estimate. Do not present that join as a measured path.'),
          p('If the ball or disc never comes back into view, for example a drive that disappears into the woods, end the line where it went out of sight. Inventing a landing you did not see is the quickest way to make a clip look fake.'),
        ],
      },
      {
        heading: 'Fix timing around the obstacle',
        blocks: [
          p('If the line seems to jump when the ball reappears, the point after the obstacle is on the wrong frame. Scroll to the first frame where the ball is clearly visible again and move the point there. If the line runs ahead behind the tree, move the point on the frame where the ball disappeared.'),
          linked('More repair steps are in ', { href: sitePath('/learn/fix-a-trace-by-hand/'), label: 'fix a missing or drifting tracer line' }, '.'),
        ],
      },
    ],
    settings: [
      { name: 'Mode', value: 'Trace golf or Free curve, as for the shot', when: 'Obstacle handling works on the line you already traced.' },
      { name: 'Hidden section', value: 'From the frame the ball goes behind to the frame it comes out', when: 'Trees, poles, players and nets between the camera and the flight.' },
      { name: 'Key points', value: 'One on each side of the obstacle', when: 'In Free curve, so the line joins up where the flight reappears.' },
    ],
    troubleshooting: [
      {
        problem: 'The line pops out of the tree trunk',
        cause: 'The hidden section starts or ends a few frames off.',
        fix: 'Scrub through those frames slowly and line up the start and end of the hidden section with the trunk.',
      },
      {
        problem: 'The line jumps where the ball reappears',
        cause: 'The point after the obstacle is on the wrong frame.',
        fix: 'Move it to the first frame where the ball is clearly visible again.',
      },
      {
        problem: 'Tracking followed a branch',
        cause: 'Moving leaves near the flight looked like the ball or disc.',
        fix: 'Correct the arc and landing point in Trace golf, or add or move key points in Free curve.',
      },
      {
        problem: 'The flight never comes back into view',
        cause: 'The ball or disc went out of sight and stayed there.',
        fix: 'End the line where it disappeared rather than guessing a landing.',
      },
    ],
    faqs: [
      { question: 'Can Tracer trace a disc hidden by a tree?', answer: 'You can hide the section of the line that passes behind an obstacle using Style > Color segments and the clear style. Any flight drawn through an unseen section is your estimate.' },
      { question: 'Can I make only part of the line transparent?', answer: 'Yes. With Premium, Style > Color segments and the clear style make a section of the line transparent.' },
      { question: 'Does it work when the camera moved?', answer: 'Yes. The line stays in place when the camera moves. Check the hidden section\'s edges with Preview after any big camera movement.' },
      { question: 'Does it work for golf and disc golf?', answer: 'Yes. Obstacle handling works on the traced line in either mode.' },
    ],
    relatedSlugs: ['fix-a-trace-by-hand', 'film-a-disc-flight'],
    productLink: TRACER_LINK,
  },
];

export const MOVED_GUIDES: readonly MovedGuide[] = [
  { slug: 'trace-golf-video-without-tripod', target: 'film-a-golf-ball-flight' },
  { slug: 'add-distance-label-to-golf-video', target: 'film-a-golf-ball-flight' },
  { slug: 'trace-a-putt', target: 'film-a-disc-flight' },
  { slug: 'add-tracer-to-disc-golf-video', target: 'film-a-disc-flight' },
];

export function tutorialBySlug(slug: string): Tutorial {
  const found: Tutorial | undefined = TUTORIALS.find((tutorial) => tutorial.slug === slug);
  if (found === undefined) throw new Error(`Unknown tutorial: ${slug}`);
  return found;
}

export function relatedTutorials(tutorial: Tutorial): readonly Tutorial[] {
  return tutorial.relatedSlugs.map(tutorialBySlug);
}

export function tutorialsIn(category: TutorialCategory): readonly Tutorial[] {
  return TUTORIALS.filter((tutorial) => tutorial.category === category);
}
