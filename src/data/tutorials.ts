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

const TRACER_LINK: TutorialLink = { href: sitePath('/tracer/'), label: 'SundayStroke Tracer for golf' };
const DISC_LINK: TutorialLink = { href: sitePath('/tracer/disc-golf/'), label: 'SundayStroke Tracer for disc golf' };
const MANUAL_LINK: TutorialLink = { href: sitePath('/manual-tracing'), label: 'manual tracing reference' };
const FIX_LINK: TutorialLink = { href: sitePath('/learn/fix-a-trace-by-hand/'), label: 'fix a tracer line by hand' };

const DISC_AFTER: Clip = { src: '/media/learn/disc-golf-result.mp4', poster: '/media/learn/disc-golf-result.jpg', label: 'The traced disc flight' };

const DISTANCE_CAPTURE: TutorialImage = phoneCapture('golf-step-distance', 'The example drive with a 247 YD distance tag, a gold line and the landing marked at 5.6 s');
const TOOL_STRIP_CAPTURE: TutorialImage = phoneCapture('golf-step-distance', 'The effects editor on the example drive, with a gold line and the tool strip of Style, Landing, Line, Motion, Distance and Segments under the clip');

const STABILIZATION: TutorialSetting = {
  name: 'Stabilization',
  value: 'Smart, Fast or Off',
  when: 'If the camera was still, turning it off speeds things up. If the line jumps suddenly, try changing from Smart to Fast.',
};
const LINE_SHEET: TutorialSetting = {
  name: 'Line',
  value: 'Width, Fade, Light or Depth, and Tail',
  when: 'Pick a width that stays visible without covering the ball or disc. Fade sets how long the line stays after the landing.',
};
const SHOT_TYPE_ANY: TutorialSetting = {
  name: 'Shot type',
  value: 'Any sport',
  when: 'Set it in Settings before you tap Trace a shot. Golf is for golf balls in the air.',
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
        p('The first time you import a clip, Tracer asks for access to your photos, so it can read a slow-motion clip at the speed it was filmed. A clip can be up to 60 seconds or 3,600 frames long, whichever comes first: 15 seconds at 240 frames a second. From a longer clip, Tracer keeps the first part that fits.'),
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
          'The effects editor on the example drive, with a gold line.',
          [mark(8, 80, 'Style: the ten looks.'), mark(41.5, 80, 'Line: Width, Fade, Light and Tail.'), mark(58, 80, 'Motion: nine moving effects.'), mark(91.5, 80, 'Segments, for hiding part of the line.')],
        ),
        p('Tap Next to open the effects editor. The tool strip under the clip has Style, Landing, Line, Motion, Distance and Segments.'),
        p('Style holds ten looks: Floodlit, single colors such as White, Volt, Gold, Flare and Lime, three blue gradients, and Custom as the last tile. Custom blends any two colors: tap Start and End under the looks to pick them.'),
        p('Floodlit and White are free; the rest need Premium. Against a blue sky, Floodlit and Gold read best. Against gray cloud, pick Volt or Flare.'),
        p('On a tracked golf shot the Line sheet has Width, Fade, Light and Tail. Fade sets how long the line stays after the ball lands, and Light sets which side the light on the line comes from. Landing sets the effect where the ball comes down: None and Ping are free. Motion has nine moving effects: Wave, Electricity, Sparks, Rings, Twist, Glitch, Vapor Trail, Sparkle and Heat.'),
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
          'Or film in Tracer: the camera button on the home screen, Record a shot. Tap Record, and Tracer cuts each shot into its own clip.',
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
    { question: 'What about a putt?', answer: 'A putt rolls on the green instead of flying, so you set Shot type to Any sport and draw its line through a few points. The putt guide has the steps.' },
    { question: 'Do I have to find the impact frame myself?', answer: 'No. Tracer finds the strike when you import the clip. If the line starts in the wrong place, tap Start, then Change start frame.' },
  ],
  relatedSlugs: ['fix-a-trace-by-hand', 'trace-a-putt', 'film-a-disc-flight'],
  productLink: TRACER_LINK,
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
  {
    slug: 'film-a-disc-flight',
    shape: 'classic',
    category: 'disc-golf',
    title: 'How to trace a disc golf flight on iPhone',
    pageTitle: 'How to Trace a Disc Golf Flight on iPhone · SundayStroke',
    description: 'Trace a disc golf throw on iPhone with the Any sport shot type: track the disc from release, fix the points where it drifts, then save the video.',
    summary: 'Track the disc from release and correct the line point by point.',
    intro: [
      'SundayStroke Tracer handles discs with its Any sport shot type: put the cursor on the disc at release and Tracer can follow it, then you add or move points wherever the line needs help.',
      'This guide is about the editing: selecting the disc, correcting the line and checking the timing. Below is a real traced throw.',
    ],
    hero: null,
    clips: [DISC_AFTER],
    sections: [
      {
        heading: 'Film the release and the complete disc flight',
        blocks: [
          p('The trace can only be as good as what the camera saw. Two things matter most: a clear view of the disc leaving the hand, and as much of the flight in the frame as possible.'),
          tips([
            'Keep the thrower\'s body from covering the release.',
            'Use the 1x lens, lock focus and exposure by touching and holding on the thrower, and start recording before the run-up.',
            'Keep recording until the disc lands. A trace that stops mid-air looks unfinished.',
            'Bright disc colors such as orange, pink and yellow are far easier to follow against trees than white or grey plastic.',
          ]),
          linked('For camera positions, including where to prop the phone when you are on your own, see ', { href: sitePath('/learn/add-tracer-to-disc-golf-video/'), label: 'how to film disc golf on iPhone when playing solo' }, '.'),
        ],
      },
      {
        heading: 'Set Any sport and pick the release frame',
        blocks: [
          steps([
            'In Settings, under Shot type, pick Any sport. It stays set for your next throws.',
            'On the home screen, tap Trace a shot and pick your throw from Photos.',
            'On the Start frame step, scroll the timeline to the frame where the disc has just left the hand and is clear of the arm, then tap Next.',
            'Zoom in with two fingers and move the cursor onto the disc.',
            'Tap Track Disc, then Start tracking, and let Tracer follow the disc through the flight.',
          ]),
          p('Choose a frame where the disc is clearly separated from the hand and arm, so the cursor sits on the disc alone.'),
        ],
      },
      {
        heading: 'Place points where the flight changes',
        blocks: [
          p('Play the trace back and look for the places where the line leaves the disc. The bar under the clip has Add, Delete, Prev, Next and Full Editor: Prev and Next step from point to point, Add puts a point where the cursor is, and Delete removes the selected one. Start with a few useful points and add more only where the visible flight requires them.'),
          sub('Early flight'),
          p('The first meters are fast and the disc is often small against the trees. Check that the line leaves the hand in the right direction, and add a point just after release if it does not.'),
          sub('Turn and fade'),
          p('Follow the flight visible in your clip. A right-handed backhand may turn right before fading left; a right-handed forehand usually has the opposite tendency. Left-handed throws reverse those directions. Disc stability, release angle, speed and wind can change the shape, so place points where your disc actually travels.'),
          sub('Landing or basket approach'),
          p('Add a point where the disc lands, hits the chains or touches the ground. If it skips or rolls, decide whether you want the line to stop at the first touch or follow it on the ground, and place the last point there.'),
        ],
      },
      {
        heading: 'Check timing and line alignment',
        blocks: [
          p('Play the clip and watch the line grow with the disc, not ahead of or behind it. If it runs ahead, that point is on the wrong frame: scroll to where the disc really is and move it. Watch once at normal speed and once scrubbing slowly through the turn.'),
        ],
      },
      {
        heading: 'Style and save the video',
        blocks: [
          p('Tap Next to open the effects editor. In Style, choose a line that stands out from the trees and sky; in Line, set the width and depth. Colors other than Floodlit and White, gradients and the Motion effects such as Electricity and Wave come with Premium. Tap the Export chip, then Save when it looks right; free saves carry a small watermark.'),
        ],
      },
    ],
    settings: [{ ...SHOT_TYPE_ANY, when: 'Every disc throw: drives, approaches, rollers and putts.' }, STABILIZATION, LINE_SHEET],
    troubleshooting: [
      {
        problem: 'The line drifts off the disc in the turn',
        cause: 'The disc changes direction and shrinks as it flies away.',
        fix: 'Add a point at the frame where the line leaves the disc, and move it onto the disc.',
      },
      {
        problem: 'Tracking follows the wrong object',
        cause: 'A bird, a falling leaf or another player crossed the disc.',
        fix: 'Step through that part with Prev and Next, delete the points on the wrong object and add points on the disc.',
      },
      {
        problem: 'The disc disappears behind trees',
        cause: 'The camera cannot see the disc, so nothing can follow it there.',
        fix: 'Place points where it went in and came out. For the hidden part, see the guide to showing a flight behind trees.',
      },
      {
        problem: 'The disc is too small to see',
        cause: 'Long drives filmed from far away end up as a few pixels.',
        fix: 'Zoom in with two fingers to place points precisely. Next time, film closer or from behind the thrower so the disc stays in view longer.',
      },
    ],
    faqs: [
      { question: 'Does Tracer follow a disc automatically?', answer: 'Yes, with the Any sport shot type. Put the cursor on the disc at release and tap Track Disc. Where the line drifts, add or move points by hand.' },
      { question: 'How many points should I add?', answer: 'Start with enough to describe the visible flight, then add points where the line departs from the disc. More points help at changes in direction, not everywhere.' },
      { question: 'What happens when the disc leaves the frame?', answer: 'Nothing in the video shows where it went after that. End the line at the edge of the frame, or keep it short of the edge so it does not look cut off.' },
    ],
    relatedSlugs: ['add-tracer-to-disc-golf-video', 'fix-a-trace-by-hand', 'trace-behind-trees'],
    productLink: DISC_LINK,
  },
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
    slug: 'trace-a-putt',
    shape: 'classic',
    category: 'golf',
    title: 'How to add a tracer line to a putting video',
    pageTitle: 'How to Add a Tracer to a Putting Video on iPhone · SundayStroke',
    description: 'Add a line to a putting video with the Any sport shot type. Place points along the visible roll, refine the path and finish at the cup or stopping point.',
    summary: 'Draw the break of a putt into the cup, point by point.',
    intro: [
      'For a golf putt, set Shot type to Any sport and place points on the rolling ball. Start where the ball begins moving, add points where the line misses the visible path, and finish where the ball stops or enters the cup.',
      'The Golf shot type follows a ball in flight, so a putt is drawn by hand with Any sport and a few points. This guide covers the camera angle, the points to place and the finishing touches.',
    ],
    hero: null,
    clips: [],
    sections: [
      {
        heading: 'Why putts use Any sport',
        blocks: [
          p('The Golf shot type follows a ball in the air and draws an arc from the club to the landing point. A putt rolls along the green and may break sideways, so that arc does not describe it. Any sport draws a smooth line through points you place on the ball, so the line can follow the visible roll.'),
        ],
      },
      {
        heading: 'Film the putt from the right angle',
        blocks: [
          sub('Behind the ball, on the line'),
          p('Crouch 1 to 2 meters behind the ball, phone held low, a little above knee height, looking down the line to the hole. Choose enough height to see the rolling path clearly, and remember that perspective affects how the break looks. Keep the cup in the frame for the whole roll.'),
          sub('Behind the hole, facing the golfer'),
          p('Standing behind the cup shows the golfer\'s stroke and the ball coming towards you. It is a good angle for short putts and holed-out celebrations, but the break can be harder to see because the ball rolls towards the camera.'),
          tips([
            'Keep your shadow and the golfer\'s shadow off the line.',
            'Lock focus and exposure on the ball before the stroke, so the camera does not refocus on the flag.',
            'Hold still. A putt is slow, so there is no need to follow the ball; keep the start and the cup both in view.',
            'Film the whole thing, from the stroke to the ball dropping or stopping.',
          ]),
        ],
      },
      {
        heading: 'Trace the putt step by step',
        blocks: [
          steps([
            'In Settings, under Shot type, pick Any sport.',
            'On the home screen, tap Trace a shot and pick the putt from Photos.',
            'On the Start frame step, scroll to the frame where the ball starts rolling, then tap Next.',
            'Zoom in with two fingers, move the cursor onto the ball and tap Add to place the first point.',
            'Scroll forward to the widest point of the break, where the ball is furthest from a straight line to the hole, and add a point on the ball.',
            'Scroll to the frame where the ball reaches the cup, or stops, and add the last point there.',
            'Play the clip. Add one more point only if the line cuts a corner the ball did not.',
          ]),
          p('Start with a few points and add more only where the line misses the visible path. A long putt that breaks both ways may need more than a short, straight one.'),
        ],
      },
      {
        heading: 'Make the line end at the cup',
        blocks: [
          p('Put the final point on the frame where the ball reaches the edge of the cup, not a frame later when it has already vanished. For a miss, end the line where the ball stops, so it shows exactly how far past or short it went.'),
          p('In the effects editor, set the width in Line so it does not cover the cup or ball, and in Style choose a line that stands out against green grass, such as White or Floodlit.'),
        ],
      },
      {
        heading: 'Use traced putts for practice',
        blocks: [
          p('Film several putts from the same fixed position and trace their visible paths. Compare start direction and finishing position. The video alone cannot tell you whether a miss came from aim, stroke, pace or the read, and perspective affects how the break looks.'),
        ],
      },
    ],
    settings: [
      { ...SHOT_TYPE_ANY, when: 'Every putt, short or long.' },
      { name: 'Points', value: 'A few to start', when: 'Start, any clear change in the roll, and finish; add more only where the line misses the ball.' },
      { ...LINE_SHEET, when: 'The line should not cover the ball or the cup.' },
      { name: 'Stabilization', value: 'Smart, Fast or Off', when: 'If the phone was still, Off speeds things up.' },
    ],
    troubleshooting: [
      {
        problem: 'The line cuts across the break',
        cause: 'There is no point at the widest part of the curve.',
        fix: 'Scroll to the frame where the ball is furthest from a straight line and add a point on the ball.',
      },
      {
        problem: 'The line overshoots the hole',
        cause: 'The last point is on a frame after the ball dropped.',
        fix: 'Move the last point to the frame where the ball reaches the edge of the cup.',
      },
      {
        problem: 'The ball is hard to see on the green',
        cause: 'A shadow or a low angle into the sun hides the white ball.',
        fix: 'Zoom in with two fingers to place points. Next time, film with the sun behind you or to the side.',
      },
      {
        problem: 'The line is shaky',
        cause: 'The phone moved slightly while you crouched.',
        fix: 'If the line jumps suddenly, try changing Stabilization from Smart to Fast and play the clip again. Next time, rest your elbows on your knees when filming.',
      },
    ],
    faqs: [
      { question: 'Can Tracer follow a putt on its own?', answer: 'Automatic golf ball tracking is built for balls in the air. For putts, set Shot type to Any sport and place a few points.' },
      { question: 'What is the best angle to film a putt?', answer: 'Film from behind the ball with the start and cup visible. Choose enough height to see the rolling path clearly. Keep the camera position consistent when comparing putts.' },
      { question: 'Does it work for disc golf putts?', answer: 'Yes. Disc putts use Any sport too, and Tracer can follow a disc once you tap Track Disc at release.' },
      { question: 'Can I add how long the putt was?', answer: 'Yes, with Premium. Tap Distance, type the number and tap Set; the units can be feet, meters, yards or none.' },
    ],
    relatedSlugs: ['fix-a-trace-by-hand', 'film-a-disc-flight', 'film-a-golf-ball-flight'],
    productLink: TRACER_LINK,
  },
  {
    slug: 'add-tracer-to-disc-golf-video',
    shape: 'classic',
    category: 'disc-golf',
    title: 'How to Film Disc Golf on iPhone When Playing Solo',
    pageTitle: 'How to Film Disc Golf on iPhone When Playing Solo · SundayStroke',
    description: 'Position your iPhone and film a useful disc golf clip on your own: where to prop the phone for drives, approaches and putts, then trace it and share.',
    summary: 'Position your iPhone and capture a useful clip before editing.',
    intro: [
      'Film, trace and share a disc golf throw using your iPhone. This guide focuses on camera placement and filming on your own. For detailed editing steps, use the disc flight tracing tutorial.',
      'Below is a finished trace from the app.',
    ],
    hero: { src: '/media/learn/disc-golf-flight.jpg', alt: 'A disc golf throw in Tracer with the whole flight drawn from release to landing', caption: 'A finished trace: the whole disc flight, from release to landing', width: 601, height: 1036 },
    clips: [DISC_AFTER],
    sections: [
      {
        heading: 'Where to put the phone for each throw',
        blocks: [
          sub('Drives: behind the thrower'),
          p('Stand or prop the phone 3 to 5 meters behind the tee pad, a step to the side of the run-up so the body does not hide the release. Hold it at chest height and leave the top half of the frame for the flight.'),
          sub('Approaches and upshots: from the side'),
          p('For an approach, choose a side angle that shows the flight while keeping you and the phone outside the intended landing area and likely misses. The best position depends on the hole and the throw. Keep the basket in the frame if you can.'),
          sub('Putts: behind the putter or beside the basket'),
          p('Behind the putter at waist height shows the line to the basket. Beside the basket, 2 to 3 meters off to one side, catches the disc hitting chains. Either way, keep both the release and the basket in the frame for the whole putt.'),
        ],
      },
      {
        heading: 'Filming on your own',
        blocks: [
          
          tips([
            'Lean the phone against your bag or cart, angled up so the flight fits, and check the framing before you walk to the tee.',
            'Start recording, then throw. Trim the extra seconds later in Photos.',
            'Use the 1x lens; 0.5x makes the disc a speck in the air.',
            'Touch and hold on the tee pad to lock focus and exposure.',
            'Throw a bright disc. Orange, pink, yellow and lime stand out against trees; white and grey plastic disappear against cloud.',
          ]),
          p('With a friend filming: both hands, elbows tucked, still for the release, then a slow follow if the disc heads out of frame.'),
        ],
      },
      {
        heading: 'Camera settings for disc flights',
        blocks: [
          tips([
            'In good light, try normal video at 60 frames per second for a drive. Review the disc\'s visibility before filming more throws; a higher frame rate alone does not guarantee sharper footage.',
            'Slo-mo at 120 or 240 frames per second makes a whole drive take a long time to play, so keep it for putts and short approaches.',
            'Film upright for stories and reels, sideways for long drives that cross the frame.',
          ]),
        ],
      },
      {
        heading: 'Trace the flight with Any sport',
        blocks: [
          steps([
            'In Settings, under Shot type, pick Any sport.',
            'On the home screen, tap Trace a shot and pick the throw from Photos.',
            'On the Start frame step, scroll to the frame just after release, when the disc is clear of the hand, then tap Next.',
            'Zoom in with two fingers and move the cursor onto the disc.',
            'Tap Track Disc, then Start tracking, and play the line back.',
            'Where the line drifts off the disc, add or move a point on the disc in that frame.',
            'Tap Next, choose a line in Style, then tap the Export chip and Save.',
          ]),
          linked('For more on correcting the line, see ', { href: sitePath('/learn/film-a-disc-flight/'), label: 'how to trace a disc golf flight' }, '.'),
        ],
      },
      {
        heading: 'Make it look good on a phone screen',
        blocks: [
          tips([
            'Pick a line color that contrasts with the background: the Floodlit line or white against dark trees, a strong color against a bright sky.',
            'In Line, try Depth, and check the width on your phone.',
            'With Premium, you can add a gradient, a Motion effect or a landing effect beyond Ping.',
            'Keep it short: a second before the throw and a beat after the landing.',
          ]),
        ],
      },
      {
        heading: 'Share the clip',
        blocks: [
          p('Save puts the finished video in Photos, and Share sends it straight to another app. Free saves carry a small watermark and an end card; Premium saves have neither. Add who threw it, the hole and the disc in your caption.'),
        ],
      },
    ],
    settings: [
      { ...SHOT_TYPE_ANY, when: 'Every disc throw.' },
      { name: 'Frame rate', value: '60 frames per second to start', when: 'In good light, for drives and long approaches. Check a test clip.' },
      STABILIZATION,
      LINE_SHEET,
    ],
    troubleshooting: [
      {
        problem: 'The line drifts in the turn',
        cause: 'The disc changes direction and shrinks as it flies away.',
        fix: 'Add a point on the disc at the frame where the line leaves it.',
      },
      {
        problem: 'Tracking follows a bird or a branch',
        cause: 'Something moved across the disc\'s path.',
        fix: 'Step through that part with Prev and Next, delete the points on the wrong object and add points on the disc.',
      },
      {
        problem: 'The disc vanishes against white cloud',
        cause: 'A pale disc against a pale sky has no contrast.',
        fix: 'Place points by hand where you can still make it out. Throw a brighter disc or film from a lower angle with trees behind the flight.',
      },
      {
        problem: 'The line jumps when the friend filming moved',
        cause: 'Camera movement may have displaced the line.',
        fix: 'Try changing Stabilization from Smart to Fast in Settings, play the clip again, and correct it with points.',
      },
    ],
    faqs: [
      { question: 'Can I make a disc golf flight tracer with just my phone?', answer: 'Yes. Film on your iPhone, trace it in Tracer with the Any sport shot type and save to Photos. No computer or desktop editing software is needed.' },
      { question: 'Does Tracer follow the disc automatically?', answer: 'Yes, with Any sport, after you put the cursor on the disc at release and tap Track Disc. You add or move points by hand wherever the line drifts.' },
      { question: 'Where should I stand to film a drive?', answer: '3 to 5 meters behind the tee pad, a step to the side of the run-up, at about chest height.' },
      { question: 'Can I trace an old clip?', answer: 'Yes, you pick the video from Photos. It works best when you can see the disc leave the hand.' },
    ],
    relatedSlugs: ['film-a-disc-flight', 'trace-behind-trees', 'fix-a-trace-by-hand'],
    productLink: DISC_LINK,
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
    relatedSlugs: ['fix-a-trace-by-hand', 'add-tracer-to-disc-golf-video', 'film-a-disc-flight'],
    productLink: TRACER_LINK,
  },
];

export const MOVED_GUIDES: readonly MovedGuide[] = [
  { slug: 'trace-golf-video-without-tripod', target: 'film-a-golf-ball-flight' },
  { slug: 'add-distance-label-to-golf-video', target: 'film-a-golf-ball-flight' },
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
