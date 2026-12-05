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

const DISTANCE_CAPTURE: TutorialImage = phoneCapture('golf-step-distance', 'The example drive with a 247 YD distance tag, a gold line and the landing marked at 5.6 s');
const TOOL_STRIP_CAPTURE: TutorialImage = phoneCapture('golf-step-distance', 'The effects editor on the example drive, with a gold line, the 247 YD distance tag from Step 5 and the tool strip of Style, Landing, Line, Motion, Distance and Segments under the clip');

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
  description: 'Trace a golf ball on iPhone: pick the swing, let Tracer follow the ball, check the landing, pick a line and add the carry. Worked on a real 247-yard drive.',
  summary: 'Pick the swing, let Tracer find the strike and follow the ball, check the landing, add the carry and save.',
  answer: [
    'Open Tracer, tap Trace a shot and pick your swing from Photos. Tracer finds the strike and follows the ball into the air. Check where it lands, pick a line, type the carry if you know it, and save to Photos.',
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
      heading: 'Step 1: pick the swing',
      blocks: [
        steps([
          'In Settings, check that Shot type says Golf.',
          'On the home screen, tap Trace a shot and pick the swing from Photos.',
        ]),
        p('Tracer finds the strike on its own and starts the line there. On the example drive the strike is frame 6.'),
        p('A clip can be up to 60 seconds or 3,600 frames long, whichever comes first: 15 seconds at 240 frames a second. From a longer clip, Tracer keeps the first part that fits.'),
      ],
    },
    {
      heading: 'Step 2: let Tracer follow the ball',
      blocks: [
        p('Tracking takes a few seconds. While it runs, the bar at the bottom says Tracking ball and counts up to 100%. If it loses the ball, the app offers Change impact frame, Try again and Draw by hand.'),
        p('If the line starts in the wrong place, tap Start, then Change start frame, and drag the timeline to the frame where the club meets the ball. When the whole trace has gone wrong, open the menu at the top and tap Reset trace and confirm with Reset. Tracer runs its automatic detection again.'),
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
        p('When Tracer did not see the ball come down, a diamond appears on the highest point of the line inside Landing. Drag it up or down to set how high the ball flew.'),
      ],
    },
    {
      heading: 'Step 4: pick a line',
      blocks: [
        screenshot(
          TOOL_STRIP_CAPTURE,
          'The effects editor on the example drive, with a gold line. The 247 YD tag comes in Step 5.',
          [mark(8, 80, 'Style: the ten looks.'), mark(41.5, 80, 'Line: Width, Fade, Light and Tail.'), mark(58, 80, 'Motion: nine moving effects.'), mark(91.5, 80, 'Segments, for hiding part of the line.')],
        ),
        p('Tap Next to open the effects editor. The tool strip under the clip has Style, Landing, Line, Motion, Distance and Segments.'),
        p('Style holds ten looks: Floodlit, single colors such as White, Volt, Gold, Flare and Lime, three blue gradients, and Custom as the last tile. Custom blends any two colors: tap Start and End under the looks to pick them.'),
        p('Floodlit and White are free; the rest need Premium. Against a blue sky, Floodlit and Gold read best. Against gray cloud, pick Volt or Flare.'),
        p('On a tracked golf shot the Line sheet has Width, Fade, Light and Tail. Fade sets how long the line stays after the ball lands, and Light moves the light that casts the line\'s shadow from side to side. Landing sets the effect where the ball comes down: None and Ping are free. Motion has nine moving effects: Wave, Electricity, Sparks, Rings, Twist, Glitch, Vapor Trail, Sparkle and Heat.'),
      ],
    },
    {
      heading: 'Step 5: add the carry',
      blocks: [
        screenshot(
          DISTANCE_CAPTURE,
          'The example drive with its carry on screen.',
          [mark(31, 38, 'The distance tag: 247 YD.'), mark(62, 51, 'The landing, tagged at 5.6 s.'), mark(75, 80, 'Distance in the tool strip.')],
        ),
        steps([
          'Tap Distance in the tool strip.',
          'Type the number. The example uses 247.',
          'Under Units, pick Feet, Meters, Yards or None.',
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
        p('Tap the Export chip at the top of the effects editor. The finished video plays, and the X in the corner takes you back to editing. Tap Save to put it in Photos, or Share to send it on.'),
        p('On the free plan, a new user\'s first free save comes 7 days after they start, then one a week, with a small watermark and an end card. Premium saves without them.'),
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
    { question: 'What about a putt?', answer: 'A putt rolls on the green instead of flying, so you set Shot type to Any sport and draw its line through a few points. The disc golf guide has a section on putts.' },
    { question: 'Do I have to find the impact frame myself?', answer: 'No. Tracer finds the strike when you import the clip. If the line starts in the wrong place, tap Start, then Change start frame.' },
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
  description: 'Trace a disc golf drive or a putt on iPhone with Any sport: put key points on the disc where the flight changes and Tracer draws the curve. Worked on a real lake throw.',
  summary: 'Set Any sport, put key points on the disc where the flight changes, set the line and save.',
  answer: [
    'In Settings, set Shot type to Any sport. Tap Trace a shot, pick the throw and set the start frame at the release. Then scroll the timeline and drag the cursor onto the disc wherever the flight changes: the release, the turn, the fade and the landing. Each of those is a key point, and Tracer draws a smooth curve through them.',
    'Every step uses the lake throw in these two clips: the throw as filmed, then the traced flight.',
  ],
  clips: {
    before: { src: '/media/learn/disc-golf-original.mp4', poster: '/media/learn/disc-golf-original.jpg', label: 'Before: the raw throw, 3.6 seconds' },
    after: { src: DISC_AFTER.src, poster: DISC_AFTER.poster, label: 'After: the flight traced in Tracer' },
  },
  sections: [
    {
      heading: 'The example throw in numbers',
      blocks: [
        figures([
          { label: 'Clip', value: '3.6 seconds at 30 frames a second, 109 frames, filmed from behind the thrower across a lake' },
          { label: 'Key points', value: 'On the release, on the climb to the left and at the landing by the hut, then one more wherever the line leaves the disc' },
          { label: 'Line', value: 'Width 92, Fade 2.0 s, Depth 1, Tail 20%' },
        ]),
        p('The curve is only as good as the points under it. Each point says where the disc is on one frame, and Tracer bends the line to pass through all of them. Put a point wherever the disc changes direction, and leave the straight parts alone. A straight putt needs two or three points. A drive that turns and then fades needs one more at each change.'),
      ],
    },
    {
      heading: 'Step 1: switch to Any sport and set the start',
      blocks: [
        steps([
          'Open Settings, tap Shot type and pick Any sport. It stays set for your next throws.',
          'On the home screen, tap Trace a shot and pick the throw from Photos.',
          'On the Start frame screen, drag the timeline to the frame where the disc has just left the hand and is clear of the arm, then tap Next.',
        ]),
        p('Golf looks for a golf ball in the air, so it cannot follow a disc. Any sport draws the line through points on whatever you put the cursor on.'),
      ],
    },
    {
      heading: 'Step 2: put the first key point on the disc',
      blocks: [
        screenshot(
          editingFrame('disc-step-release', 'The lake throw in Tracer right after release, the cursor on the disc and the first red stretch of line'),
          'The lake throw a moment after the release.',
          [
            mark(55.5, 26, 'The cursor on the disc. Drag it there.'),
            mark(50, 77.3, 'The hint above the timeline says what to do next.'),
            mark(35.5, 85, 'Each key point is a yellow dot on the timeline.'),
          ],
        ),
        p('Zoom in with two fingers if the disc is small, then drag the cursor onto it. That places the first key point on this frame. Tap Add when the cursor already sits on the disc and you want a point there without moving it.'),
      ],
    },
    {
      heading: 'Step 3: add a point where the flight bends',
      blocks: [
        screenshot(
          editingFrame('disc-step-follow', 'The cursor on the disc higher in the sky, the red line trailing back toward the thrower'),
          'Half a second later, climbing to the left.',
          [mark(60, 27.2, 'The cursor on the disc, the next key point.'), mark(78, 38, 'The line so far, back to the release.'), mark(28.5, 85, 'The earlier key points on the timeline.')],
        ),
        p('Scroll the timeline forward until the disc has clearly changed direction, and drag the cursor onto it again. On the lake throw the disc climbs to the left, then drops toward the hut on the far bank. The second point sits on the climb, where the line first starts to curve.'),
        p('Prev and Next jump from one key point to the next, and Delete removes the one you are on. If you put a point on the wrong frame, delete it rather than adding another beside it.'),
      ],
    },
    {
      heading: 'Step 4: end the curve at the landing',
      blocks: [
        screenshot(
          editingFrame('disc-step-landing', 'The whole disc flight drawn as a curve, the cursor at the landing next to a hut across the lake'),
          'The last key point, where the disc comes down.',
          [mark(37, 45, 'The cursor where the disc lands, by the hut.'), mark(56, 33.5, 'The curve Tracer draws through the points before it.')],
        ),
        p('The last point goes on the frame where the disc lands, hits the chains or leaves the picture. Play the clip back. Where the line runs ahead of the disc or cuts a corner it did not fly, scroll to that frame and drag the cursor back onto the disc.'),
        p('A faster start on a clean background: with the cursor on the disc at the release, tap Track Disc, then Start tracking. Tracer follows the disc and adds the points for you. When it says Tracking finished, trim any wrong detections on the timeline and add points to finish the curve. Against a gray sky or a busy treeline, placing the points yourself is often quicker.'),
        linked('When the line still misses, see how to ', FIX_LINK, '.'),
      ],
    },
    {
      heading: 'Step 5: set the line and save',
      blocks: [
        screenshot(
          phoneCapture('disc-step-line', 'Tracer Line sheet over the lake throw: Width 92, Fade 2.0 s, Depth 1, Tail 20%'),
          'The Line sheet with the example settings.',
          [mark(89, 79.4, 'Width 92.'), mark(89, 84.4, 'Fade 2.0 s: how long the line stays after the landing.'), mark(89, 94.5, 'Tail 20%.'), mark(87, 7.7, 'Export, when it looks right.')],
        ),
        p('Tap Next to open the effects editor, then Line. Width 92 keeps the line readable on a phone screen across a whole lake. Pick a look in Style: the Floodlit line or White reads well against dark trees, a strong color against a bright sky. Then tap the Export chip and Save.'),
        p('Floodlit and White are free. Other looks and Tail are part of Premium. On the free plan, saves come with a small watermark and an end card.'),
      ],
    },
    {
      heading: 'Where to put the phone',
      blocks: [
        tips([
          'Drives: 10 to 15 feet (3 to 5 meters) behind the tee pad, a step to the side of the run-up, so your body does not hide the release.',
          'Approaches: from the side, far enough back that the whole curve fits in the picture and out of the landing area.',
          'Putts: behind the putter at waist height, or 2 to 3 meters to one side of the basket, with the release and the chains in the picture.',
          'Filming yourself: lean the phone on your bag behind the tee pad, angled up so the flight fits. Start recording, then throw.',
          'Use the 1x lens. On 0.5x the disc shrinks to a speck. Touch and hold on the tee pad to lock focus.',
          'Throw a bright disc. Orange, pink and yellow stand out against trees, and white disappears against cloud.',
        ]),
      ],
    },
    {
      heading: 'A golf putt on the green',
      blocks: [
        p('A putt rolls instead of flying, so it uses Any sport too.'),
        steps([
          'Film from behind the ball, phone low, with the hole in the picture for the whole roll.',
          'Put a key point on the ball where it starts rolling.',
          'Add one where the break is widest, the frame where the ball is furthest from a straight line to the hole.',
          'Put the last one where the ball reaches the edge of the cup, or where it stops on a miss.',
          'Set Fade to about 1 second so the line clears soon after the ball drops.',
        ]),
      ],
    },
  ],
  faqs: [
    { question: 'Why not use Golf for a disc?', answer: 'Golf looks for a golf ball in the air. Any sport draws the line through key points on any object, so it works for discs, putts and anything else that flies or rolls.' },
    { question: 'How many key points does a throw need?', answer: 'One at the release, one at each change of direction and one at the landing. Add more only where the line leaves the disc.' },
    { question: 'What if the disc leaves the picture?', answer: 'Put the last point where it leaves. Nothing in the video shows where it went after that, so the line should end there.' },
  ],
  relatedSlugs: ['fix-a-trace-by-hand', 'trace-behind-trees', 'film-a-golf-ball-flight'],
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
    intro: 'Discs use the Any sport shot type. Put the cursor on the disc at release and Tracer can follow it, then you add or move points wherever the line needs help.',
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
    description: 'Repair a golf or disc trace that misses the flight. Fix the start, landing and height, or the points, remove wrong tracking, and review the line where the camera moves.',
    summary: 'Repair the start, landing, height or points, and remove wrong tracking.',
    intro: [
      'When a trace misses the flight, start with the part that is wrong: the start, the landing or the height of a golf line, or the points of an Any sport line. It may be a landing point in the wrong place, a line that slipped as the camera moved, or a few frames where Tracer followed something else.',
      'This guide starts with the symptom you can see, explains the likely cause, and shows the repair for both shot types. The clip shows a finished disc line.',
    ],
    hero: null,
    clips: [DISC_AFTER],
    sections: [
      {
        heading: 'Identify what went wrong',
        blocks: [
          p('Play the trace back once at normal speed and once while scrubbing slowly. Most problems fall into one of three groups, and each has a different fix.'),
          sub('Tracking follows the wrong object'),
          p('The line jumps sideways or suddenly heads somewhere the ball or disc never went. Something crossed the flight: another ball on the range, a bird, a flag or a player. Remove the wrong part, below.'),
          sub('The line drifts when the camera moves'),
          p('If the line slips as the camera moves, camera movement may be contributing to the error. Check whether the line still follows the visible ball or disc, then adjust the golf line\'s landing or the Any sport points as needed. If the line jumps suddenly, try changing Stabilization from Smart to Fast in Settings.'),
          sub('Part of the flight is missing'),
          p('The line stops early or never starts. The ball was lost against the sky, hidden by a tree, or too small and fast for those frames. Fill the gap with the landing pin on a golf line, or with points on an Any sport line.'),
        ],
      },
      {
        heading: 'Correct a golf line',
        blocks: [
          p('With the Golf shot type you rarely need to start over. The tools above the timeline are Start, Landing and Camera tilt.'),
          steps([
            'If the line starts too early or too late, tap Start, then Change start frame, and move to the frame where the club meets the ball.',
            'Tap Landing, scroll to the frame where the ball lands and drag the pin onto it.',
            'When Tracer did not see the ball come down, Landing also shows a diamond on the highest point of the line. Drag it up or down until the line sits on the ball through the flight.',
            'If tracking missed the ball entirely, tap Draw by hand: place the start on the ball, then shape the line with Start, Landing, Shape and Speed.',
            'Play the clip and check the line against the ball from start to finish.',
          ]),
          p('When the whole trace has gone wrong, open the menu at the top and tap Reset trace and confirm with Reset. Tracer runs its automatic detection again.'),
        ],
      },
      {
        heading: 'Repair an Any sport line point by point',
        blocks: [
          p('An Any sport line is a smooth line through points. When it drifts, you add or move a point where it went wrong rather than redrawing everything.'),
          steps([
            'Scroll the timeline to the first frame where the line leaves the ball or disc.',
            'Zoom in with two fingers, move the cursor onto the ball or disc and tap Add.',
            'Move forward to the next place it drifts and repeat. Points matter most where the flight bends.',
            'If a point is in the wrong place, move it rather than adding another right next to it. Prev and Next step between points, and Delete removes one.',
          ]),
          p('Start with the points where the line clearly leaves the ball or disc. Add others only where the line needs them.'),
        ],
      },
      {
        heading: 'Remove unwanted tracking',
        blocks: [
          p('When tracking picked up something that is not your ball or disc, end the line before the wrong object appears. On a golf line, move the landing pin back to where the ball really comes down. On an Any sport line, step to the wrong points with Prev and Next and tap Delete. That is quicker than fighting a track that is following the wrong thing.'),
        ],
      },
      {
        heading: 'Check the repaired section before saving',
        blocks: [
          p('Play the part you repaired at least twice. Check that the line grows with the ball rather than ahead of it, that it does not wobble between points, and that it ends where the ball or disc lands. Then tap Next, and save from the Export chip.'),
          linked('For every button and gesture with both shot types, see the full ', MANUAL_LINK, '.'),
        ],
      },
    ],
    settings: [
      { name: 'Shot type', value: 'The one the trace was made with', when: 'Repair a golf trace with Start and Landing; repair a disc or putt trace with its points.' },
      STABILIZATION,
      { name: 'Points', value: 'A few to start', when: 'Add more only where the line departs from the visible flight.' },
    ],
    troubleshooting: [
      {
        problem: 'The line wobbles between points',
        cause: 'Two points may sit very close together.',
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
        fix: 'If Stabilization is Off, set it to Smart in Settings. If the line jumps with Smart, try Fast, and play the clip again.',
      },
      {
        problem: 'The ball cannot be seen in part of the clip',
        cause: 'The ball is not visible in those frames at all.',
        fix: 'Use the visible flight before and after the gap to guide a manual correction. The hidden section is an estimate. If the ball never reappears, avoid presenting an invented landing as observed flight.',
      },
    ],
    faqs: [
      { question: 'Do I have to start again?', answer: 'Usually not. Correct the start, landing or points first. When the whole golf line is wrong, Reset trace runs the automatic detection again.' },
      { question: 'Why does my golf ball trace stop in the wrong place?', answer: 'Tracking lost the ball or followed something else near the end. Move the landing point to where the ball really lands.' },
      { question: 'Can I switch a golf trace to Any sport?', answer: 'The shot type is set in Settings before you trace. Set it to Any sport and trace the same video again if you want to draw the flight with points instead.' },
      { question: 'Which Stabilization setting should I use?', answer: 'If the camera was still, you can speed things up by setting it to Off. If the line is jumping suddenly, try changing from Smart to Fast.' },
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
    description: 'Hide part of your flight line behind trees, poles and players with Segments, and how to handle the frames the camera could not see.',
    summary: 'Hide the line behind an obstacle and handle the unseen part.',
    intro: [
      'A flight line drawn straight across a tree looks wrong. The eye knows the ball went behind the branches, so a line painted over them breaks the effect. In SundayStroke Tracer Premium, Segments lets you cut the line around an obstacle and turn that section transparent, to show the flight behind trees, poles and people.',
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
            'Trace the shot with the Golf shot type, or the throw with Any sport.',
            'Make sure the line meets the ball or disc where it goes behind the obstacle and where it comes out again. With Any sport, add a point on each of those two frames.',
            'Shape the line between those two points so it follows a believable path: the same curve the flight had before and after.',
            'Play the clip and check the line joins up smoothly on both sides of the obstacle.',
          ]),
        ],
      },
      {
        heading: 'Keep the obstacle in front of the line',
        blocks: [
          steps([
            'Tap Next to open the effects editor, then tap Segments.',
            'Scroll to the frame where the ball goes behind the obstacle and tap Cut.',
            'Scroll to the frame where it comes out again and tap Cut once more.',
            'Select the middle segment, tap Color and set its opacity to 0.',
          ]),
          p('That part of the line turns transparent. The tree or pole then appears in front, and the line picks up again on the other side. Clear does not do this: it only takes a segment\'s own color off, so the segment goes back to the line\'s style.'),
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
      { name: 'Shot type', value: 'Golf or Any sport, as for the shot', when: 'Obstacle handling works on the line you already traced.' },
      { name: 'Hidden segment', value: 'Cut where the ball goes behind and where it comes out, opacity 0', when: 'Trees, poles, players and nets between the camera and the flight.' },
      { name: 'Points', value: 'One on each side of the obstacle', when: 'With Any sport, so the line joins up where the flight reappears.' },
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
        fix: 'Correct the start and landing on a golf line, or add, move and delete points on an Any sport line.',
      },
      {
        problem: 'The flight never comes back into view',
        cause: 'The ball or disc went out of sight and stayed there.',
        fix: 'End the line where it disappeared rather than guessing a landing.',
      },
    ],
    faqs: [
      { question: 'Can Tracer trace a disc hidden by a tree?', answer: 'You can hide the section of the line that passes behind an obstacle: in Segments, cut on both sides of it, select the middle segment and set its Color opacity to 0. Any flight drawn through an unseen section is your estimate.' },
      { question: 'Can I make only part of the line transparent?', answer: 'Yes. With Premium, cut that part off in Segments and set its Color opacity to 0.' },
      { question: 'Does it work when the camera moved?', answer: 'Yes. The line stays in place when the camera moves. Scrub through the hidden segment\'s edges after any big camera movement.' },
      { question: 'Does it work for golf and disc golf?', answer: 'Yes. Segments work on the traced line with either shot type.' },
    ],
    relatedSlugs: ['fix-a-trace-by-hand', 'film-a-disc-flight', 'film-a-golf-ball-flight'],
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
