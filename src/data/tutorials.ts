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
  TutorialImage,
  TutorialLink,
} from '../types/tutorial';

export const TUTORIALS_PUBLISHED: string = '29 October 2026';
export const TUTORIALS_UPDATED: string = '27 December 2026';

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
const TOOL_STRIP_CAPTURE: TutorialImage = phoneCapture('golf-step-distance', 'The effects editor on the example drive, with a gold line, the 247 YD distance tag from Step 5 and the tool strip under the clip');

const RANGE_LANDING: TutorialImage = phoneCapture(
  'golf-step-landing',
  'Tracer trajectory step on a range drive at dusk: a pink line, the landing pin, 3.2 s on the timeline and the Start, Landing and Camera tilt tools',
);

const GOLF: Tutorial = {
  slug: 'film-a-golf-ball-flight',
  category: 'golf',
  title: 'How to add a tracer to a golf shot on iPhone',
  pageTitle: 'How to Add a Tracer to Your Golf Shot Video on iPhone · SundayStroke',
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
        p('When Tracer did not see the ball come down, a diamond appears on the highest point of the line inside Landing. Drag it up or down to set how high the ball flew.'),
      ],
    },
    {
      heading: 'Step 4: pick a line',
      blocks: [
        screenshot(
          TOOL_STRIP_CAPTURE,
          'The effects editor on the example drive, with a gold line. The 247 YD tag comes in Step 5.',
          [mark(8, 80, 'Style: the ten looks.'), mark(41.5, 80, 'Line: Width, Fade, Light and Tail.'), mark(58, 80, 'Motion: nine moving effects.')],
        ),
        p('Tap Next to open the effects editor. The tool strip under the clip starts with Style, Landing, Line, Motion and Distance.'),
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
          phoneCapture('golf-step-export', 'Tracer\'s Export screen playing the example drive, with Back, Save and Share'),
          'The Export screen.',
          [mark(38.5, 93.5, 'Save: into Photos.'), mark(67, 93.5, 'Share: to a chat or another app.')],
        ),
        p('Tap the Export chip at the top of the effects editor. The finished video plays, with Back, Save and Share under it. Back, or the X in the corner, takes you back to editing.'),
        p('Tap Save to put the video in Photos. The Flight saved sheet opens with Done, Share and Open Photos. Share, next to Save, sends the video to a chat or another app.'),
        p('On the free plan, a new user\'s first free save or share comes 7 days after they start, then one a week, with a small watermark and an end card. Premium saves without them.'),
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
    { question: 'What about a putt?', answer: 'A putt rolls on the green instead of flying, so you set Shot type to Other sport and draw its line through a few points. The disc golf guide has a section on putts.' },
    { question: 'Do I have to find the impact frame myself?', answer: 'No. Tracer finds the strike when you import the clip. If the line starts in the wrong place, tap Start, then Change start frame.' },
  ],
  relatedSlugs: ['fix-a-trace-by-hand', 'film-a-disc-flight'],
  productLink: TRACER_LINK,
};

const DISC: Tutorial = {
  slug: 'film-a-disc-flight',
  category: 'disc-golf',
  title: 'How to trace a disc golf throw or a putt on iPhone',
  pageTitle: 'How to Trace a Disc Golf Throw on iPhone · SundayStroke',
  description: 'Trace a disc golf drive or a putt on iPhone with the Disc golf shot type: tap the disc at the release and Tracer follows it, then fix the line with points. Worked on a real lake throw.',
  summary: 'Set Disc golf, tap the disc at the release, fix the line with points, set the line and save.',
  answer: [
    'In Settings, set Shot type to Disc golf. Tap Trace a shot and pick the throw. On the Release screen, scroll to the release, tap the disc and tap Track the disc: Tracer follows it through the flight. Where the line leaves the disc, tap Points and drag it back on. Tracer bends the line smoothly through each point you set.',
    'Every step uses the lake throw in these two clips: the throw as filmed, then the traced flight.',
  ],
  clips: {
    before: { src: '/media/learn/disc-golf-original.mp4', poster: '/media/learn/disc-golf-original.jpg', label: 'Before: the raw throw, 3.6 seconds' },
    after: { src: DISC_AFTER.src, poster: DISC_AFTER.poster, label: 'After: the flight traced in Tracer' },
  },
  card: { src: DISC_AFTER.poster, alt: 'A disc golf throw over a lake with the start of the flight drawn in blue', width: 716, height: 1232 },
  sections: [
    {
      heading: 'The example throw in numbers',
      blocks: [
        figures([
          { label: 'Clip', value: '3.6 seconds at 30 frames a second, 109 frames, filmed from behind the thrower across a lake' },
          { label: 'Points', value: 'On the release, on the climb to the left and at the landing by the hut, then one more wherever the line leaves the disc' },
          { label: 'Line', value: 'Width 92, Fade 2.0 s, Depth 1, Tail 20%' },
        ]),
        p('The curve is only as good as the points under it. Each point says where the disc is on one frame, and Tracer bends the line to pass through all of them. Put a point wherever the disc changes direction, and leave the straight parts alone.'),
      ],
    },
    {
      heading: 'Step 1: switch to Disc golf and tap the disc',
      blocks: [
        steps([
          'Open Settings and, under Shot type, pick Disc golf. New shots use it until you change it.',
          'On the home screen, tap Trace a shot and pick the throw from Photos.',
          'On the Release screen, scroll the timeline to the frame where the disc has left the hand and is clear of the arm, then tap the disc. Drag anywhere to fine-tune the mark.',
          'Tap Track the disc. Tracer follows it from there.',
        ]),
        p('Golf looks for a golf ball in the air, so it cannot follow a disc. Disc golf follows the disc from your mark. If tracking loses it, use Tap again on a clearer frame, or Draw by hand.'),
      ],
    },
    {
      heading: 'Step 2: put a point back on the disc',
      blocks: [
        screenshot(
          editingFrame('disc-step-release', 'The lake throw in Tracer right after release, the cross on the disc and the first red stretch of line'),
          'The lake throw a moment after the release.',
          [
            mark(55.5, 26, 'The cross on the disc. Drag it there.'),
            mark(50, 77.3, 'The hint above the timeline says what to do next.'),
            mark(35.5, 85, 'Each point is a mark on the timeline.'),
          ],
        ),
        p('A tracked line has four tools: Start, Trim, Points and Landing. Tap Points to correct the frame you see. With Draw by hand you place every point, as in the picture.'),
        p('Drag the cross onto the disc. On a frame with no point, that adds one; on a frame that has one, it moves it. While you drag, a magnifier shows the disc under your finger.'),
      ],
    },
    {
      heading: 'Step 3: add a point where the flight bends',
      blocks: [
        screenshot(
          editingFrame('disc-step-follow', 'The cross on the disc higher in the sky, the red line trailing back toward the thrower'),
          'Half a second later, climbing to the left.',
          [mark(60, 27.2, 'The cross on the disc, the next point.'), mark(78, 38, 'The line so far, back to the release.'), mark(28.5, 85, 'The earlier points on the timeline.')],
        ),
        p('Scroll the timeline forward until the disc has clearly changed direction, and drag the cross onto it again. On the lake throw the disc climbs to the left, then drops toward the hut on the far bank. The second point sits on the climb, where the line first starts to curve.'),
        p('The arrow buttons under the clip step one frame back or forward, and the trash button removes the point on the frame you are on. Tap a timeline mark to jump to its point.'),
      ],
    },
    {
      heading: 'Step 4: end the curve at the landing',
      blocks: [
        screenshot(
          editingFrame('disc-step-landing', 'The whole disc flight drawn as a curve, the cross at the landing next to a hut across the lake'),
          'The last point, where the disc comes down.',
          [mark(37, 45, 'The cross where the disc lands, by the hut.'), mark(56, 33.5, 'The curve Tracer draws through the points before it.')],
        ),
        p('The last point goes on the frame where the disc lands, hits the chains or leaves the picture. Play the clip back. Where the line runs ahead of the disc or cuts a corner it did not fly, scroll to that frame and drag the cross back onto the disc.'),
        p('On a tracked line, tap Landing to drag the end to where the disc came down, or Trim to cut an end that ran on.'),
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
        p('A golf putt rolls instead of flying, so it uses Other sport, where you place every point by hand. A disc putt stays in Disc golf.'),
        steps([
          'Film from behind the ball, phone low, with the hole in the picture for the whole roll.',
          'Put a point on the ball where it starts rolling.',
          'Add one where the break is widest, the frame where the ball is furthest from a straight line to the hole.',
          'Put the last one where the ball reaches the edge of the cup, or where it stops on a miss.',
          'Set Fade to about 1 second so the line clears soon after the ball drops.',
        ]),
      ],
    },
  ],
  faqs: [
    { question: 'Why not use Golf for a disc?', answer: 'Golf looks for a golf ball in the air. Disc golf follows a disc from the frame you tap, and Other sport draws the line through points you place on anything else that flies or rolls.' },
    { question: 'How many points does a throw drawn by hand need?', answer: 'One at the release, one at each change of direction and one at the landing. Add more only where the line leaves the disc.' },
    { question: 'What if the disc leaves the picture?', answer: 'Put the last point where it leaves. Nothing in the video shows where it went after that, so the line should end there.' },
  ],
  relatedSlugs: ['fix-a-trace-by-hand', 'film-a-golf-ball-flight'],
  productLink: DISC_LINK,
};

const FIX: Tutorial = {
  slug: 'fix-a-trace-by-hand',
  category: 'editing',
  title: 'How to fix a tracer line that drifts, stops early or crosses a tree',
  pageTitle: 'Fix a Golf or Disc Tracer Line by Hand · SundayStroke',
  description: 'Move the start and the landing, draw the flight by hand when tracking fails, remove wrong tracking and hide the line behind a tree. Worked on a real range drive.',
  summary: 'Move the start and landing, draw by hand, remove wrong tracking and hide the line behind a tree.',
  answer: [
    'Check the start and the landing first. On the trajectory step, tap Start or Landing, drag it onto the ball and scrub to the right frame. When tracking fails, tap Draw by hand in Golf, or move the points on a Disc golf or Other sport line. For a ball that passes behind a tree, cut the line where it goes in and where it comes out, then make the middle part see-through.',
    'The clips show a gray disc thrown into fog, as filmed and then traced. The steps use a golf drive on a range, and Fix 2 returns to discs.',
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
        p('When a line ends in the sky or runs into the ground, check the landing time first, then the start.'),
      ],
    },
    {
      heading: 'Find what went wrong',
      blocks: [
        p('Play the trace once at normal speed, then scrub it slowly. Look for one of these four problems:'),
        tips([
          'The line ends in the air or runs into the ground. Check the landing time first: Fix 1.',
          'The line starts off the ball, or tracking lost the ball and there is no line at all: Fix 1 or Fix 2.',
          'The line jumps sideways onto another ball, a bird, a flag or a player: Fix 3.',
          'The line is drawn across a tree the ball flew behind: Fix 4.',
        ]),
      ],
    },
    {
      heading: 'Fix 1: move the start or the landing',
      blocks: [
        screenshot(
          RANGE_LANDING,
          'The trajectory step on the range drive, with its three tools.',
          [
            mark(37, 95, 'Start: where the flight begins.'),
            mark(50, 95, 'Landing: drag the pin and set the time.'),
            mark(63, 95, 'Camera tilt: how steeply the line climbs.'),
            mark(39, 87, 'The landing time, 3.2 s.'),
          ],
        ),
        steps([
          'Tap Landing and drag the pin onto the spot where the ball comes down.',
          'Scrub the timeline to the frame it lands on. On this drive, 3.2 s.',
          'If the line starts too early or too late, tap Start, then Change start frame, and move to the frame where the club meets the ball.',
          'Play it back, then tap Next.',
        ]),
        p('When Tracer did not see the ball come down, Landing also shows a diamond on the highest point of the line. Drag it up or down until the line sits on the ball through the flight.'),
        p('When the whole trace has gone wrong, open the menu at the top, tap Reset trace and confirm with Reset. Tracer runs its automatic detection again.'),
      ],
    },
    {
      heading: 'Fix 2: draw the flight by hand',
      blocks: [
        sub('Golf mode: Draw by hand'),
        p('When tracking loses the ball, the app offers Change impact frame, Try again and Draw by hand. Draw by hand starts a rough curve from your start point. Shape it with Start, Landing, Shape and Speed until it sits on the ball, then play it back.'),
        sub('Disc golf and Other sport: move a point'),
        screenshot(
          editingFrame('fix-step-keypoint', 'A disc line over a lake, the cross on a point and its yellow dot on the timeline'),
          'A disc line: the cross moves the point at the current frame.',
          [mark(57, 27.8, 'The cross on the disc at this frame.'), mark(13, 85, 'That point on the timeline.')],
        ),
        p('A Disc golf or Other sport line is a smooth curve through points. When it drifts, move or add a point where it goes wrong instead of redrawing everything.'),
        steps([
          'Scroll the timeline to the first frame where the line leaves the ball or disc.',
          'Drag the cross back onto it. On a frame with no point, the drag adds one.',
          'Move on to the next place it drifts and repeat. Points matter most where the flight bends.',
          'The arrow buttons step one frame at a time, and the trash button removes the point on the current frame.',
        ]),
        screenshot(
          learnImage('fix-step-fog', 'A disc throw in fog with a cyan line leaving the thrower toward the gray sky', 540, 960),
          'The fog throw from the clips, one second in.',
          [mark(54, 27.5, 'The head of the line, on a disc the eye can barely see.')],
        ),
        p('Fog, a pale sky and bright cloud make the ball hard to follow. Put the points where you saw it fly.'),
      ],
    },
    {
      heading: 'Fix 3: remove wrong tracking',
      blocks: [
        p('When tracking picks up something that is not your ball or disc, end the line before the wrong object appears. On a Golf line, move the landing pin back to where the ball comes down. On a tracked disc line, use Trim at the ends and Points in the middle. On a line drawn with points, tap each wrong mark on the timeline, then the trash button.'),
      ],
    },
    {
      heading: 'Fix 4: hide the line behind a tree',
      blocks: [
        screenshot(
          phoneCapture('fix-step-segments', 'Tracer effects editor on the range drive with the tool strip Style, Landing, Line, Motion, Distance and Segments'),
          'The effects editor on the range drive.',
          [mark(92, 88, 'Segments, the last tool in the strip.'), mark(8, 88, 'Style sets the color of the whole line.')],
        ),
        steps([
          'Tap Next to open the effects editor, then tap Segments.',
          'Scrub to the frame where the ball goes behind the tree and tap Cut.',
          'Scrub to the frame where it comes out and tap Cut again. The line is now in three segments.',
          'Select the middle segment, tap Color and drag its opacity to 0.',
          'Play it back. The line stops at the trunk and carries on past it.',
        ]),
        p('For a ball hidden from 1.8 seconds to 2.3, the cuts go at those two times and the hidden part lasts half a second. A cut a few frames off makes the line pop out of the trunk. Merge joins a segment back to its neighbor, and Clear takes off a segment\'s own color. Coloring a segment, see-through included, is part of Premium.'),
        p('The camera never saw the ball behind the tree, so the line through that part is your estimate. If the ball never comes back into view, end the line where it went out of sight instead of drawing a landing you did not see.'),
      ],
    },
    {
      heading: 'If the line jumps when the camera moves',
      blocks: [
        p('Camera shake can cause it. Settings has Stabilization: Smart, Fast or Off. If the line jumps with Smart, change it to Fast and trace the clip again. If the phone sat still, Off is quickest.'),
      ],
    },
    {
      heading: 'Check the repair before you save',
      blocks: [
        p('Play the repaired part twice. The line should grow with the ball, not ahead of it, and end where the ball or disc lands. Then tap Next and save from the Export chip.'),
        linked('For every button and gesture, see the ', MANUAL_LINK, '.'),
      ],
    },
  ],
  faqs: [
    { question: 'Do I have to start again?', answer: 'No. Correct the start, landing or points first. When the whole Golf line is wrong, Reset trace runs the automatic detection again.' },
    { question: 'Can I switch a golf trace to Disc golf or Other sport?', answer: 'Yes. On the home screen, touch and hold the video, open Sport and pick the new one. A video that has a line asks first, because the change clears its line so you can trace it again.' },
    { question: 'Does hiding part of the line work for discs too?', answer: 'Yes. Segments work on the traced line with every shot type.' },
  ],
  relatedSlugs: ['film-a-golf-ball-flight', 'film-a-disc-flight'],
  productLink: TRACER_LINK,
};

export const TUTORIALS: readonly Tutorial[] = [GOLF, DISC, FIX];

export const MOVED_GUIDES: readonly MovedGuide[] = [
  { slug: 'trace-golf-video-without-tripod', target: 'film-a-golf-ball-flight' },
  { slug: 'add-distance-label-to-golf-video', target: 'film-a-golf-ball-flight' },
  { slug: 'trace-a-putt', target: 'film-a-disc-flight' },
  { slug: 'add-tracer-to-disc-golf-video', target: 'film-a-disc-flight' },
  { slug: 'trace-behind-trees', target: 'fix-a-trace-by-hand' },
];

export function tutorialBySlug(slug: string): Tutorial {
  const found: Tutorial | undefined = TUTORIALS.find((tutorial) => tutorial.slug === slug);
  if (found === undefined) throw new Error(`Unknown tutorial: ${slug}`);
  return found;
}

export function relatedTutorials(tutorial: Tutorial): readonly Tutorial[] {
  return tutorial.relatedSlugs.map(tutorialBySlug);
}

export const CATEGORY_LABELS: Readonly<Record<TutorialCategory, string>> = {
  golf: 'Golf',
  'disc-golf': 'Disc golf',
  editing: 'Fixing a line',
};
