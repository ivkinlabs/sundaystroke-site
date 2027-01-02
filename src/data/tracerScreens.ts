import type { EffectGroup, EffectTile, MediaItem, PictureCard } from '../types/feature';

function screen(name: string, alt: string, caption: string): MediaItem {
  return { src: `/media/tracer/screens/${name}.webp`, alt, caption };
}

function premiumEffect(name: string, file: string, alt: string): EffectTile {
  return { name, access: 'Premium', picture: { src: `/media/tracer/effects/${file}.webp`, alt } };
}

const GOLF_GLOW: MediaItem = screen('golf-glow', 'A golfer finishing her swing at dusk as the ball flight burns up the screen', 'Golf · the Heat effect');
const GOLF_MOTION: MediaItem = screen('golf-motion', 'Four clips with the flight drawn in Wave, Electricity, Sparks and Rings, and the sliders that set them', 'Golf · motion effects');
const GOLF_MORE_MOTION: MediaItem = screen('golf-more-motion', 'Four golf clips with the flight drawn in Twist, Glitch, Vapor Trail and Sparkle, and the sliders that set them', 'Golf · more motion effects');
const GOLF_LANDING: MediaItem = screen('golf-landing', 'Four golf clips with the landing marked by Ping, Carry, Reticle and Scope', 'Golf · landing effects');
const GOLF_FINDS_THE_BALL: MediaItem = screen('golf-finds-the-ball', 'A golfer watching her tee shot over a lake as Tracer draws the flight and counts 4.4 seconds', 'Golf · automatic tracking');
const GOLF_STACK: MediaItem = screen('golf-stack', 'The Motion sheet with Electricity at 100 and Sparks at 91 over a drive', 'Golf · mix two effects');
const GOLF_FIX: MediaItem = screen('golf-fix-by-hand', 'A golfer at address while the start of the line is moved onto the ball by hand', 'Golf · fix it by hand');

const DISC_TRACED: MediaItem = screen('disc-traced', 'A disc golfer on a wooded trail watching a glowing line follow his drive', 'Disc golf · the whole flight');
const DISC_ELECTRICITY: MediaItem = screen('disc-electricity', 'A disc golfer at sunset with his drive drawn as a bolt of electricity', 'Disc golf · the Electricity effect');
const DISC_SPARKLE: MediaItem = screen('disc-sparkle', 'A drive through autumn woods drawn as a thin line of stars', 'Disc golf · the Sparkle effect');
const DISC_FOLLOWS: MediaItem = screen('disc-follows', 'A disc golfer by a pond as Tracer follows his throw and counts 2.9 seconds', 'Disc golf · follows the disc');
const DISC_BY_HAND: MediaItem = screen('disc-by-hand', 'A disc golfer below a stone ruin while a point of the line is moved by hand', 'Disc golf · fine tune by hand');
const DISC_LANDING: MediaItem = screen('disc-landing', 'A disc golfer in autumn woods with the landing of his throw marked by a scope', 'Disc golf · the landing');

export const TRACER_GOLF_SCREENS: readonly MediaItem[] = [GOLF_GLOW, GOLF_MOTION, GOLF_MORE_MOTION, GOLF_LANDING, GOLF_FINDS_THE_BALL, GOLF_STACK, GOLF_FIX];

export const TRACER_DISC_SCREENS: readonly MediaItem[] = [DISC_TRACED, DISC_ELECTRICITY, DISC_SPARKLE, DISC_FOLLOWS, DISC_BY_HAND, DISC_LANDING];

export const TRACER_HOME_SCREENS: readonly MediaItem[] = [GOLF_GLOW, DISC_ELECTRICITY, GOLF_FINDS_THE_BALL, DISC_TRACED, GOLF_MOTION, DISC_FOLLOWS, GOLF_LANDING, DISC_LANDING];

const SPARKS: EffectTile = premiumEffect('Sparks', 'sparks', 'A disc flight by a pond breaking into pink and gold sparks');

const MOTION_EFFECTS: readonly EffectTile[] = [
  premiumEffect('Wave', 'wave', 'A tee shot by the sea with a teal wave running along the line'),
  premiumEffect('Electricity', 'electricity', 'A shot over an oak tree drawn as a thin bolt of electricity'),
  SPARKS,
  premiumEffect('Rings', 'rings', 'A tee shot over a lake with rings spreading around a pink line'),
  premiumEffect('Twist', 'twist', 'A drive drawn as two ribbons, pink and blue, twisting around each other'),
  premiumEffect('Glitch', 'glitch', 'A white line down a fairway with broken, shifted slices'),
  premiumEffect('Vapor Trail', 'vapor', 'A high iron leaving a soft white trail like a plane'),
  premiumEffect('Sparkle', 'sparkle', 'A drive at dusk drawn as a column of pink, blue and gold stars'),
  premiumEffect('Heat', 'heat', 'A drive at dusk burning up the screen like a flame'),
];

const LANDING_EFFECTS: readonly EffectTile[] = [
  { name: 'Ping', access: 'Free', picture: { src: '/media/tracer/effects/ping.webp', alt: 'Blue rings spreading on the grass where the ball lands' } },
  premiumEffect('Carry', 'carry', 'A gold line down a fairway with a small ring where the ball lands'),
  premiumEffect('Reticle', 'reticle', 'Pink corner brackets around the landing on a green by the sea'),
  premiumEffect('Scope', 'scope', 'A scope and the word Impact where a white line comes down'),
];

export const TRACER_EFFECT_GROUPS: readonly EffectGroup[] = [
  { title: 'Nine motion effects', body: 'Tap Motion in the effects editor. Each effect has its own slider, and you can mix several on one line.', tiles: MOTION_EFFECTS },
  { title: 'The landing', body: 'Tap Landing to choose what happens where the ball comes down. Ping is free; Premium adds these three and Impact.', tiles: LANDING_EFFECTS },
];

export const DISC_EFFECTS: readonly EffectTile[] = [
  premiumEffect('Electricity', 'disc-electricity', 'A disc drive at sunset drawn as a blue bolt of electricity'),
  SPARKS,
  premiumEffect('Sparkle', 'disc-sparkle', 'A disc drive through the woods drawn as a thin line of stars'),
];

function golfSteps(videoLibrary: string): readonly PictureCard[] {
  return [
    {
      title: 'Pick your swing',
      body: `In Settings, check that Shot type says Golf. On the home screen, tap Trace a shot and pick the video from ${videoLibrary}. Tracer finds the strike and follows the ball.`,
      picture: { src: '/media/tracer/steps/track.webp', alt: 'Tracer drawing a pink line along a tee shot over a lake, with 4.4 seconds on the counter' },
    },
    {
      title: 'Check the line',
      body: 'Play it back. If the line starts wrong, tap Start and move it onto the ball. If the end is off, tap Landing and move the pin to where the ball lands.',
      picture: { src: '/media/tracer/steps/fix.webp', alt: 'The start of a blue line being moved onto the ball, with the Start, Landing and Camera tilt tools below' },
    },
    {
      title: 'Style it and save',
      body: `Tap Next, pick a look in Style, then add an effect in Motion if you want one. Tap the Export chip: Save puts the video in ${videoLibrary} and Share sends it on.`,
      picture: { src: '/media/tracer/steps/style.webp', alt: 'The Motion sheet with Electricity and Sparks turned up, and the Export chip above the video' },
    },
  ];
}

export const TRACER_GOLF_STEPS: readonly PictureCard[] = golfSteps('Photos');
export const TRACER_ANDROID_STEPS: readonly PictureCard[] = golfSteps('your gallery');
