import { sitePath } from '../utils/paths';
import type {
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
  TutorialImage,
  TutorialLink,
} from '../types/tutorial';

export const TUTORIALS_PUBLISHED: string = '29 October 2026';
export const TUTORIALS_UPDATED: string = '5 December 2026';

function p(text: string): ParagraphBlock {
  return { kind: 'paragraph', text };
}

function subheading(text: string): SubheadingBlock {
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
const FIX_LINK: TutorialLink = { href: sitePath('/learn/fix-a-trace-by-hand/'), label: 'fix a tracer line by hand' };

const RANGE_LANDING: TutorialImage = phoneCapture(
  'golf-step-landing',
  'Tracer trajectory step on a range drive at dusk: a pink line, the landing pin, 3.2 s on the timeline and the Start, Landing and Camera tilt tools',
);

const GOLF: Tutorial = {
  slug: 'film-a-golf-ball-flight',
  category: 'golf',
  title: 'How to add a golf ball tracer to an iPhone video',
  pageTitle: 'How to Add a Golf Ball Tracer to iPhone Video · SundayStroke',
  description: 'Trace a golf ball on iPhone: set the strike frame, let Tracer follow the ball, check the landing, pick a line and add the carry. Worked on a real 247-yard drive.',
  summary: 'Set the strike frame, let Tracer follow the ball, check the landing, add the carry and save.',
  answer: [
    'Open Tracer, tap Trace a shot and pick your swing from Photos. Set the frame where the club meets the ball and Tracer follows the ball up the sky. Check where it lands, pick a line, type the carry if you know it, and save to Photos.',
    'Every step uses the drive in these two clips: the swing as it came off the phone, then the same swing traced in Tracer.',
  ],
  clips: {
    before: { src: '/media/learn/golf-original.mp4', poster: '/media/learn/golf-original.jpg', label: 'Before: the raw swing, 10 seconds' },
    after: { src: '/media/learn/golf-result.mp4', poster: '/media/learn/golf-result.jpg', label: 'After: the flight traced in Tracer' },
  },
  card: { src: '/media/learn/golf-result.jpg', alt: 'A drive on a sunny fairway with the ball flight drawn as a red line', width: 720, height: 900 },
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
        screenshot(
          learnImage('golf-step-tracking', 'Tracer following a golf ball after the strike, a yellow box around the ball and Tracking in progress at the bottom', 540, 858),
          'The example drive half a second after the strike.',
          [mark(69, 37.6, 'The yellow box sits on the ball as it climbs past the trees.'), mark(49, 89.6, 'Tracking in progress shows until the run ends.')],
        ),
        p('Tracking takes a few seconds. If it loses the ball, the app offers Change impact frame, Try again and Draw by hand.'),
        linked('When the line comes out wrong, see how to ', FIX_LINK, '.'),
      ],
    },
    {
      heading: 'Step 3: check where the ball lands',
      blocks: [
        screenshot(
          RANGE_LANDING,
          'The landing check on a range drive at dusk. This ball comes down 3.2 seconds after the strike.',
          [
            mark(58, 39, 'The landing pin. Drag it onto the spot where the ball comes down.'),
            mark(39, 87, 'The landing time on the timeline: 3.2 s.'),
            mark(50, 95, 'The Landing tool, between Start and Camera tilt.'),
            mark(92, 94, 'Next, once the line sits on the ball.'),
          ],
        ),
        p('The trajectory step shows the whole line. Tap Landing, drag the pin to where the ball lands and scrub the timeline to the frame it lands on. On the example drive that is 5.6 seconds.'),
        p('Camera tilt changes how steeply the line climbs, for a phone that was pointing up or down. If the line already follows the ball, leave it.'),
      ],
    },
    {
      heading: 'Step 4: pick a line',
      blocks: [
        screenshot(
          phoneCapture('golf-step-style', 'Tracer Style sheet over the example drive with eleven line looks, Floodlit selected'),
          'The Style sheet on the example drive.',
          [mark(11, 87, 'Floodlit, the look picked here.'), mark(11, 94, 'Single colors: Volt, Flare, White, Gold and Lime.'), mark(93, 81.5, 'The check closes the sheet.')],
        ),
        p('Next opens the effects editor. The tool strip under the clip has Style, Landing, Line, Motion, Distance and Segments. Style holds eleven looks: Floodlit, DGPT and its reverse, three blue gradients and five single colors.'),
        p('Against a blue sky, pink and gold read best. Against gray cloud, pick Volt or Flare. Line sets the width, how long the line stays after the landing, and the tail. Motion adds a wave or electricity.'),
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
        p('Use a yardage you trust: a rangefinder, a GPS app or the marker on the course. The distance tag is part of Premium.'),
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
        p('Tap Export, then Save to put the video in Photos, or Share to send it on. A free account saves one video a week, with a small watermark and an end card. If the clip uses a Premium look, the free save goes back to the plain line.'),
      ],
    },
    {
      heading: 'Film the next one so it traces first time',
      blocks: [
        tips([
          'Stand 3 to 4 meters (10 to 12 feet) behind the golfer and a step to the side, so the body does not hide the ball at the strike.',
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
        p('A tripod helps, and you can do without one. Hold the phone in both hands with your elbows in, or lean it on a bag. When the camera moves, Tracer keeps the line on the flight.'),
        p('Settings has Stabilization: Smart, Fast or Off. Off is quickest when the phone sat still. If the line jumps on a handheld clip, try Fast.'),
      ],
    },
  ],
  faqs: [
    { question: 'Does it work on irons, wedges and chips?', answer: 'Yes. Any golf ball in the air traces the same way. On a chip, stand closer so the ball stays big in the picture.' },
    { question: 'What about a putt?', answer: 'A putt rolls, so it goes through Any sport mode, where you place the line through key points. The disc guide has the putt steps.' },
  ],
  relatedSlugs: ['fix-a-trace-by-hand', 'film-a-disc-flight'],
  productLink: TRACER_LINK,
};

const DISC: Tutorial = {
  slug: 'film-a-disc-flight',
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
  card: { src: '/media/learn/disc-golf-result.jpg', alt: 'A disc golf throw over a lake with the flight drawn as a blue and red line', width: 716, height: 1232 },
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
          editingFrame('disc-step-release', 'The lake throw in Tracer right after release, the crosshair on the disc and the first red line'),
          'The lake throw a moment after the release.',
          [
            mark(55.5, 26, 'The crosshair on the disc. Drag it there.'),
            mark(50, 77.3, 'The hint: scroll the timeline and move the cursor to add key points.'),
            mark(50, 85, 'Each key point shows as a yellow dot on the timeline.'),
          ],
        ),
        p('Scroll the strip at the bottom to a frame and drag the crosshair onto the disc. That places a key point at that frame.'),
        p('A faster start: with the crosshair on the disc at the release, tap Track Disc and Tracer follows the disc and adds the key points for you. If it says Tracking stopped early, tap Try again or carry on by hand with the steps below. On a gray sky or a busy treeline, placing the points yourself is often quicker.'),
      ],
    },
    {
      heading: 'Step 3: follow the climb',
      blocks: [
        screenshot(
          editingFrame('disc-step-follow', 'The crosshair on the disc higher in the sky, the red line trailing back toward the thrower'),
          'Half a second later, on the way up.',
          [mark(60, 27.2, 'The crosshair on the disc, higher and further left.'), mark(86, 46.7, 'The line drawn so far, back to the release.')],
        ),
        p('Scroll forward a few frames and move the crosshair onto the disc again. The line grows behind it. On the example the disc climbs to the left over the water.'),
      ],
    },
    {
      heading: 'Step 4: catch the top of the arc',
      blocks: [
        screenshot(
          editingFrame('disc-step-apex', 'The disc flight arc with its peak drawn and the crosshair a little past the top'),
          'A moment after the highest point.',
          [mark(47, 32.8, 'The crosshair a little past the top.'), mark(60, 27.7, 'The top of the arc.')],
        ),
        p('Put a point where the disc stops climbing. Skip it and the arc comes out flat.'),
      ],
    },
    {
      heading: 'Step 5: set the landing',
      blocks: [
        screenshot(
          editingFrame('disc-step-landing', 'The whole disc flight drawn as an arc, the crosshair at the landing next to a hut across the lake'),
          'The last point, where the disc comes down.',
          [mark(37, 45, 'The crosshair where the disc lands, by the hut.'), mark(50, 85, 'The key point at this frame on the timeline.')],
        ),
        p('The last point goes where the disc lands or leaves the picture. Play it back. If the line drifts off the disc anywhere, scroll there and drag the crosshair back onto it.'),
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
        p('Tap Next, then Line. Width 92 keeps the line readable on a phone screen across a whole lake. Pick a color in Style, then tap Export and Save. The tail and the Style looks are part of Premium. A free save uses the plain line.'),
      ],
    },
    {
      heading: 'Drives, approaches and putts',
      blocks: [
        tips([
          'Drives: film from 3 to 5 meters behind the tee pad, a step to the side of the run-up.',
          'Approaches: film from the side, level with the top of the flight, so the height shows.',
          'Putts: film from behind the putter or beside the basket, with the release and the chains in the picture. Two or three points cover a putt.',
        ]),
        subheading('A golf putt on the green'),
        steps([
          'Set Shot type to Any sport. Golf mode looks for a ball in the air, and a putt stays on the ground.',
          'Film from behind the ball, low, with the hole in the picture.',
          'Put a key point on the ball at the strike, one where the break starts and one where the ball stops or drops.',
          'Set Fade to about 1 second so the line clears soon after the ball drops.',
        ]),
        p('On your own? Lean the phone on your bag behind the tee pad, start recording, then throw. Use the 1x lens and a bright disc: orange, pink and yellow stand out against trees, and white disappears against cloud.'),
      ],
    },
  ],
  faqs: [
    { question: 'Why not use Golf mode for a disc?', answer: 'Golf mode looks for a golf ball. Any sport draws the line through key points, so it works for discs, putts and anything else that flies or rolls.' },
  ],
  relatedSlugs: ['fix-a-trace-by-hand', 'film-a-golf-ball-flight'],
  productLink: DISC_LINK,
};

const FIX: Tutorial = {
  slug: 'fix-a-trace-by-hand',
  category: 'editing',
  title: 'How to fix a tracer line that drifts, stops early or crosses a tree',
  pageTitle: 'Fix a Golf or Disc Tracer Line by Hand · SundayStroke',
  description: 'Move the start and the landing, draw the flight by hand when tracking fails, and hide the line behind a tree with Segments. Worked on a real range drive.',
  summary: 'Move the start and landing, draw by hand, and hide the part behind a tree.',
  answer: [
    'Most bad lines come from a wrong start or landing. On the trajectory step, tap Start or Landing, drag it onto the ball and scrub to the right frame. When tracking fails, tap Draw by hand and shape the curve yourself. For a ball that passes behind a tree, cut the line where it goes in and where it comes out, then make the middle part see-through.',
    'The clips show the hardest case: a gray disc against gray fog, before and after tracing. The worked example is a golf drive on a range. The Any sport part of Fix 2 goes back to the disc.',
  ],
  clips: {
    before: { src: '/media/learn/fix-original.mp4', poster: '/media/learn/fix-original.jpg', label: 'Before: a disc thrown into fog, 7.5 seconds' },
    after: { src: '/media/learn/fix-result.mp4', poster: '/media/learn/fix-result.jpg', label: 'After: the flight traced in Tracer' },
  },
  card: { src: '/media/learn/fix-result.jpg', alt: 'A disc throw in fog with a cyan flight line', width: 540, height: 960 },
  sections: [
    {
      heading: 'The example: a range drive that lands at 3.2 seconds',
      blocks: [
        figures([
          { label: 'Shot', value: 'A drive on a range at dusk, filmed from behind the golfer' },
          { label: 'Strike to landing', value: '3.2 seconds' },
          { label: 'Landing pin', value: 'On the turf where the ball comes down, at 3.2 s on the timeline' },
          { label: 'Pin left at 2.5 s', value: 'The line would stop 0.7 seconds early, in mid-air' },
        ]),
        p('A line that ends in the sky or keeps going into the ground almost always has the landing at the wrong time. Fix that first, then look at the start.'),
      ],
    },
    {
      heading: 'Fix 1: move the start or the landing',
      blocks: [
        screenshot(
          RANGE_LANDING,
          'The trajectory step on the range drive, with its three tools.',
          [
            mark(37, 95, 'Start: drag where the flight begins.'),
            mark(50, 95, 'Landing: drag the pin and set the time.'),
            mark(63, 95, 'Camera tilt: how steeply the line climbs.'),
            mark(39, 87, 'The landing time, 3.2 s.'),
          ],
        ),
        steps([
          'Tap Landing and drag the pin onto the spot where the ball comes down.',
          'Scrub the timeline to the frame it lands on. On this drive, 3.2 s.',
          'If the line starts off the ball, tap Start and drag the start onto the ball. After an automatic start, Start also offers Change start frame, which tracks again from the frame you pick.',
          'Play it back, then tap Next.',
        ]),
        p('When the camera lost the ball on the way down, the Landing tool also shows a diamond at the top of the arc. Drag it up or down to set how high the ball went.'),
      ],
    },
    {
      heading: 'Fix 2: draw the flight by hand',
      blocks: [
        subheading('Golf mode: Draw by hand'),
        p('When tracking fails, the app offers Change impact frame, Try again and Draw by hand. Draw by hand gives a curve with four handles: the start, two shape handles and the landing. Moving the start or the landing keeps the shape of the curve. A shape handle moves on its own.'),
        subheading('Any sport mode: move a key point'),
        screenshot(
          editingFrame('fix-step-keypoint', 'An Any sport line over a lake, the crosshair on a key point and its yellow dot on the timeline'),
          'An Any sport line: the crosshair moves the key point at the current frame.',
          [mark(57, 27.8, 'The crosshair on the disc at this frame.'), mark(13, 85, 'That key point on the timeline.')],
        ),
        p('In Any sport every line is drawn through key points. Scroll to the frame where the line is off the disc and drag the crosshair back onto it.'),
        screenshot(
          learnImage('fix-step-fog', 'A disc throw in fog with a cyan line leaving the thrower toward the gray sky', 540, 960),
          'The fog throw from the clips, one second in.',
          [mark(54, 27.5, 'The head of the line, on a disc the eye can barely see.')],
        ),
        p('Fog, a pale sky or a ball against bright cloud are the usual cases where the camera barely sees the ball. Put the points where you saw it fly.'),
      ],
    },
    {
      heading: 'Fix 3: hide the line behind a tree',
      blocks: [
        screenshot(
          phoneCapture('fix-step-segments', 'Tracer effects editor on the range drive with the tool strip Style, Landing, Line, Motion, Distance and Segments'),
          'The effects editor on the range drive.',
          [mark(92, 88, 'Segments, the last tool in the strip.'), mark(8, 88, 'Style sets the color of the whole line.')],
        ),
        steps([
          'Tap Segments.',
          'Scrub to the frame where the ball goes behind the tree and tap Cut.',
          'Scrub to the frame where it comes out and tap Cut again. The line is now in three segments.',
          'Select the middle segment, tap Color and drag its opacity to 0.',
          'Play it back. The line stops at the trunk and carries on past it.',
        ]),
        p('For a ball hidden from 1.8 seconds to 2.3, the cuts go at those two times and the hidden part lasts half a second. Merge joins a segment back to its neighbor, and Clear takes off a segment\'s own color. Color segments are part of Premium.'),
      ],
    },
    {
      heading: 'If the line jumps when the camera moves',
      blocks: [
        p('That comes from camera shake, not from the line. In Settings, change Stabilization from Smart to Fast and trace the clip again.'),
      ],
    },
  ],
  faqs: [],
  relatedSlugs: ['film-a-golf-ball-flight', 'film-a-disc-flight'],
  productLink: TRACER_LINK,
};

export const TUTORIALS: readonly Tutorial[] = [GOLF, DISC, FIX];

export const MOVED_GUIDES: readonly MovedGuide[] = [
  { slug: 'trace-golf-video-without-tripod', target: 'film-a-golf-ball-flight', title: 'How to trace a golf video without a tripod' },
  { slug: 'add-distance-label-to-golf-video', target: 'film-a-golf-ball-flight', title: 'How to add a distance label to a golf video' },
  { slug: 'trace-a-putt', target: 'film-a-disc-flight', title: 'How to trace a putt' },
  { slug: 'add-tracer-to-disc-golf-video', target: 'film-a-disc-flight', title: 'How to film disc golf when playing solo' },
  { slug: 'trace-behind-trees', target: 'fix-a-trace-by-hand', title: 'How to show a flight behind trees' },
];

export function tutorialBySlug(slug: string): Tutorial {
  const tutorial = TUTORIALS.find((candidate) => candidate.slug === slug);
  if (tutorial === undefined) throw new Error(`Unknown tutorial: ${slug}`);
  return tutorial;
}

export function relatedTutorials(tutorial: Tutorial): readonly Tutorial[] {
  return tutorial.relatedSlugs.map(tutorialBySlug);
}

export const CATEGORY_LABELS: Readonly<Record<TutorialCategory, string>> = {
  golf: 'Golf',
  'disc-golf': 'Disc golf',
  editing: 'Fixing a line',
};
