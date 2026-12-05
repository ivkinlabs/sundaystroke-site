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
const DISC_EDITING: Clip = { src: '/media/learn/disc-golf-editing.mp4', poster: '/media/learn/disc-golf-editing.jpg', label: 'Editing: key points placed along a Free curve line' };

const STABILIZATION: TutorialSetting = {
  name: 'Stabilization',
  value: 'Smart, Fast or Off',
  when: 'If the camera was still, turning it off speeds things up. If the line jumps suddenly, try changing from Smart to Fast.',
};
const RENDER_3D: TutorialSetting = {
  name: '3D look',
  value: 'On or off, as you prefer',
  when: 'Gives the line a sense of depth rather than a flat stroke on the picture.',
};
const LINE_WIDTH: TutorialSetting = {
  name: 'Line width',
  value: 'Adjust to suit the clip',
  when: 'Preview on your phone and choose a width that stays visible without covering the ball or disc.',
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
    { question: 'What about a putt?', answer: 'A putt rolls on the green instead of flying, so you draw its line by hand through a few points. The putt guide has the steps.' },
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
  {
    slug: 'film-a-disc-flight',
    shape: 'classic',
    category: 'disc-golf',
    title: 'How to trace a disc golf flight on iPhone',
    pageTitle: 'How to Trace a Disc Golf Flight on iPhone · SundayStroke',
    description: 'Add a flight line to a disc golf throw with Free curve. Select the disc at release, add or move key points where the line drifts, then save the video.',
    summary: 'Select the disc and correct the line in Free curve.',
    intro: [
      'SundayStroke Tracer handles discs in its Free curve mode: select the disc at release and Tracer can follow it, then you add or move key points wherever the line needs help.',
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
        heading: 'Open Free curve and select the release frame',
        blocks: [
          steps([
            'Open Tracer and tap Free curve on the home screen.',
            'Pick your throw from Photos.',
            'Scroll the timeline to the frame where the disc has just left the hand and is clear of the arm.',
            'Zoom in with two fingers and move the cursor onto the disc to select it.',
            'Let Tracer follow the disc through the flight, then play it back.',
          ]),
          p('Choose a frame where the disc is clearly separated from the hand and arm, so the cursor sits on the disc alone.'),
        ],
      },
      {
        heading: 'Place points where the flight changes',
        blocks: [
          p('Watch the playback and look for the places where the line leaves the disc. Add a key point where the line departs from the disc. Start with a few useful points and add more only where the visible flight requires them.'),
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
          p('Tap Preview and watch the line grow with the disc, not ahead of or behind it. If it runs ahead, that point is on the wrong frame: scroll to where the disc really is and move it. Watch once at normal speed and once scrubbing slowly through the turn.'),
        ],
      },
      {
        heading: 'Style and save the video',
        blocks: [
          p('Choose a line color that stands out from the trees and sky, set the width, and turn on the 3D look if you like it. A gradient or effects such as electricity or wave come with Premium. Save to Photos when it looks right; free saves carry a small watermark.'),
        ],
      },
    ],
    settings: [{ name: 'Mode', value: 'Free curve', when: 'Every disc throw: drives, approaches, rollers and putts.' }, STABILIZATION, RENDER_3D, LINE_WIDTH],
    troubleshooting: [
      {
        problem: 'The line drifts off the disc in the turn',
        cause: 'The disc changes direction and shrinks as it flies away.',
        fix: 'Add a key point at the frame where the line leaves the disc, and move it onto the disc.',
      },
      {
        problem: 'Tracking follows the wrong object',
        cause: 'A bird, a falling leaf or another player crossed the disc.',
        fix: 'Add or move key points on the disc through that part of the flight.',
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
      { question: 'Does Tracer follow a disc automatically?', answer: 'Yes, in Free curve. Select the disc at release and Tracer can follow it. Where the line drifts, add or move key points by hand.' },
      { question: 'How many key points should I add?', answer: 'Start with enough to describe the visible flight, then add points where the line departs from the disc. More points help at changes in direction, not everywhere.' },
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
    slug: 'trace-a-putt',
    shape: 'classic',
    category: 'golf',
    title: 'How to add a tracer line to a putting video',
    pageTitle: 'How to Add a Tracer to a Putting Video on iPhone · SundayStroke',
    description: 'Add a line to a putting video with Free curve. Place key points along the visible roll, refine the path and finish at the cup or stopping point.',
    summary: 'Draw the break of a putt into the cup with Free curve.',
    intro: [
      'For a golf putt, use Free curve and place key points on the rolling ball. Start where the ball begins moving, add points where the line misses the visible path, and finish where the ball stops or enters the cup.',
      'Automatic golf ball tracking is part of Trace golf, which follows a ball in flight, so a putt is drawn by hand in Free curve with a few key points. This guide covers the camera angle, the points to place and the finishing touches.',
    ],
    hero: null,
    clips: [],
    sections: [
      {
        heading: 'Why putts use Free curve',
        blocks: [
          p('Trace golf follows a ball in the air and draws an arc from the club to the landing point. A putt rolls along the green and may break sideways, so that arc does not describe it. Free curve draws a smooth line through key points you place on the ball, so the line can follow the visible roll.'),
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
            'Open Tracer and tap Free curve on the home screen.',
            'Pick the putt from Photos.',
            'Scroll the timeline to the frame where the ball starts rolling and zoom in with two fingers.',
            'Move the cursor onto the ball to place the first key point.',
            'Scroll forward to the widest point of the break, where the ball is furthest from a straight line to the hole, and place a point on the ball.',
            'Scroll to the frame where the ball reaches the cup, or stops, and place the last point there.',
            'Tap Preview. Add one more point only if the line cuts a corner the ball did not.',
          ]),
          p('Start with a few points and add more only where the line misses the visible path. A long putt that breaks both ways may need more than a short, straight one.'),
        ],
      },
      {
        heading: 'Make the line end at the cup',
        blocks: [
          p('Put the final key point on the frame where the ball reaches the edge of the cup, not a frame later when it has already vanished. For a miss, end the line where the ball stops, so it shows exactly how far past or short it went.'),
          p('Preview the width so the line does not cover the cup or ball, and choose a color that stands out against green grass, such as white or the Floodlit line.'),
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
      { name: 'Mode', value: 'Free curve', when: 'Every putt, short or long.' },
      { name: 'Key points', value: 'A few to start', when: 'Start, any clear change in the roll, and finish; add more only where the line misses the ball.' },
      { name: 'Line width', value: 'Adjust to suit the clip', when: 'The line should not cover the ball or the cup.' },
      { name: 'Stabilization', value: 'Smart, Fast or Off', when: 'If the phone was still, turning it off speeds things up.' },
    ],
    troubleshooting: [
      {
        problem: 'The line cuts across the break',
        cause: 'There is no point at the widest part of the curve.',
        fix: 'Scroll to the frame where the ball is furthest from a straight line and add a key point on the ball.',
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
        fix: 'If the line jumps suddenly, try changing stabilization from Smart to Fast and preview again. Next time, rest your elbows on your knees when filming.',
      },
    ],
    faqs: [
      { question: 'Can Tracer follow a putt on its own?', answer: 'Automatic golf ball tracking is part of Trace golf, which is built for balls in the air. For putts, place a few key points in Free curve.' },
      { question: 'What is the best angle to film a putt?', answer: 'Film from behind the ball with the start and cup visible. Choose enough height to see the rolling path clearly. Keep the camera position consistent when comparing putts.' },
      { question: 'Does it work for disc golf putts?', answer: 'Yes. Disc putts use Free curve too, and Tracer can follow a disc after you select it at release.' },
      { question: 'Can I add how long the putt was?', answer: 'Yes, with Premium. You type a distance and a counter runs up during the roll.' },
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
      'Film, trace and share a disc golf throw using your iPhone. This guide focuses on camera placement and filming on your own. For detailed Free curve editing steps, use the disc flight tracing tutorial.',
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
        heading: 'Trace the flight in Free curve',
        blocks: [
          steps([
            'Open Tracer and tap Free curve.',
            'Pick the throw from Photos.',
            'Scroll the timeline to the frame just after release, when the disc is clear of the hand.',
            'Zoom in with two fingers and move the cursor onto the disc to select it.',
            'Let Tracer follow the disc, then tap Preview.',
            'Where the line drifts off the disc, add or move a key point on the disc in that frame.',
            'Choose a line style and save the video to Photos.',
          ]),
          linked('For more on correcting the line, see ', { href: sitePath('/learn/film-a-disc-flight/'), label: 'how to trace a disc golf flight' }, '.'),
        ],
      },
      {
        heading: 'Make it look good on a phone screen',
        blocks: [
          tips([
            'Pick a line color that contrasts with the background: the Floodlit line or white against dark trees, a strong color against a bright sky.',
            'Try the 3D look, and preview the width on your phone.',
            'With Premium, you can add a gradient, a tail length or a landing effect.',
            'Keep it short: a second before the throw and a beat after the landing.',
          ]),
        ],
      },
      {
        heading: 'Share the clip',
        blocks: [
          p('Tracer saves the finished video to Photos, so you post it from there to any app you like. Free saves carry a small watermark; Premium saves have none. Add who threw it, the hole and the disc in your caption.'),
        ],
      },
    ],
    settings: [
      { name: 'Mode', value: 'Free curve', when: 'Every disc throw.' },
      { name: 'Frame rate', value: '60 frames per second to start', when: 'In good light, for drives and long approaches. Check a test clip.' },
      STABILIZATION,
      RENDER_3D,
    ],
    troubleshooting: [
      {
        problem: 'The line drifts in the turn',
        cause: 'The disc changes direction and shrinks as it flies away.',
        fix: 'Add a key point on the disc at the frame where the line leaves it.',
      },
      {
        problem: 'Tracking follows a bird or a branch',
        cause: 'Something moved across the disc\'s path.',
        fix: 'Add or move key points on the disc through that part of the flight.',
      },
      {
        problem: 'The disc vanishes against white cloud',
        cause: 'A pale disc against a pale sky has no contrast.',
        fix: 'Place key points by hand where you can still make it out. Throw a brighter disc or film from a lower angle with trees behind the flight.',
      },
      {
        problem: 'The line jumps when the friend filming moved',
        cause: 'Camera movement may have displaced the line.',
        fix: 'Try changing stabilization from Smart to Fast in Settings, preview again, and correct with key points.',
      },
    ],
    faqs: [
      { question: 'Can I make a disc golf flight tracer with just my phone?', answer: 'Yes. Film on your iPhone, trace in Tracer\'s Free curve mode and save to Photos. No computer or desktop editing software is needed.' },
      { question: 'Does Tracer follow the disc automatically?', answer: 'Yes, in Free curve, after you select the disc at release. You add or move key points by hand wherever the line drifts.' },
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
