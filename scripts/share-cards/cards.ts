import type { CardArt, Screen, ShareCard } from './types.ts';

const FOOTAGE = 'scripts/share-cards/media';
const GPS_SCREENS = 'public/media/golf-gps';
const TUTORIAL_SCREENS = 'public/media/learn';

function photo(name: string, position: string): CardArt {
  return { kind: 'photo', image: `${FOOTAGE}/${name}.jpg`, position };
}

function phonePair(front: string, back: string): CardArt {
  const screens: readonly Screen[] = [
    { image: back, left: 905, top: 90, width: 256, height: 555, tilt: 4 },
    { image: front, left: 660, top: 40, width: 276, height: 598, tilt: -4 },
  ];
  return { kind: 'phones', screens };
}

export const SHARE_CARDS: readonly ShareCard[] = [
  {
    file: 'home',
    title: ['Trace golf', 'and disc', 'golf.'],
    detail: ['Plus free GPS yardages', 'for every hole.'],
    apps: ['tracer', 'golfGps'],
    art: {
      kind: 'phones',
      screens: [
        { image: `${FOOTAGE}/golf-dusk.jpg`, left: 520, top: 100, width: 240, height: 520, tilt: -5 },
        { image: `${GPS_SCREENS}/03-map-distance.jpg`, left: 914, top: 100, width: 240, height: 520, tilt: 5 },
        { image: `${FOOTAGE}/disc-desert.jpg`, left: 702, top: 28, width: 266, height: 574, tilt: 0 },
      ],
    },
  },
  { file: 'tracer', title: ['Trace every', 'golf shot.'], detail: ['Your iPhone video,', 'with a TV-style line.'], apps: ['tracer'], art: photo('golf-dusk', 'center 55%') },
  { file: 'disc', title: ['Every disc golf', 'shot, traced.'], detail: ['On the videos you film', 'with your iPhone.'], apps: ['tracer'], art: photo('disc-forest', 'center 30%') },
  { file: 'android', title: ['Trace every', 'golf shot', 'on Android.'], detail: ['Your video, with', 'a TV-style line.'], apps: ['tracer'], art: photo('golf-sunny', 'center 28%') },
  { file: 'mac', title: ['Trace your', 'flights on', 'your Mac.'], detail: ['Golf, disc golf', 'and range videos.'], apps: ['tracer'], art: { kind: 'mac', image: `${FOOTAGE}/mac-editor.jpg` } },
  { file: 'gps', title: ['Free GPS for', 'every hole.'], detail: ['Yardages on a satellite map,', 'and your score.'], apps: ['golfGps'], art: phonePair(`${GPS_SCREENS}/03-map-distance.jpg`, `${GPS_SCREENS}/04-round-summary.jpg`) },
  { file: 'scorecard', title: ['Keep score', 'and save', 'the round.'], detail: ['Free golf scorecard.'], apps: ['golfGps'], art: phonePair(`${GPS_SCREENS}/04-round-summary.jpg`, `${GPS_SCREENS}/06-round-history.jpg`) },
  { file: 'gps-handicap', title: ['Follow an', 'estimated', 'handicap.'], detail: ['With Golf GPS Pro.'], apps: ['golfGps'], art: phonePair(`${GPS_SCREENS}/05-stats.jpg`, `${GPS_SCREENS}/06-round-history.jpg`) },
  { file: 'learn', title: ['Trace a golf', 'shot or a', 'disc flight.'], detail: ['Step-by-step tutorials.'], apps: ['tracer'], art: phonePair(`${FOOTAGE}/golf-clouds.jpg`, `${FOOTAGE}/disc-castle.jpg`) },
  { file: 'learn-golf', title: ['Put a tracer', 'on a golf', 'shot.'], detail: ['iPhone tutorial.'], apps: ['tracer'], art: photo('golf-sunny', 'center 28%') },
  { file: 'learn-disc', title: ['How to trace', 'a disc golf', 'throw.'], detail: ['iPhone tutorial.'], apps: ['tracer'], art: photo('disc-castle', 'center 25%') },
  { file: 'learn-fix', title: ['Fix a tracer', 'line by hand.'], detail: ['iPhone tutorial.'], apps: ['tracer'], art: phonePair(`${TUTORIAL_SCREENS}/golf-step-landing.jpg`, `${TUTORIAL_SCREENS}/fix-step-segments.jpg`) },
  { file: 'compare-tracer', title: ['Golf ball', 'tracer apps', 'for iPhone.'], detail: ['Compared, with sources.'], apps: ['tracer'], art: photo('golf-clouds', 'center 42%') },
  { file: 'compare-gps', title: ['Free golf', 'GPS apps', 'compared.'], detail: ['Ads, free yardages', 'and download size.'], apps: ['golfGps'], art: phonePair(`${GPS_SCREENS}/03-map-distance.jpg`, `${GPS_SCREENS}/04-round-summary.jpg`) },
  { file: 'pricing', title: ['Tracer', 'Premium and', 'Golf GPS Pro.'], detail: ['Every plan and price.'], apps: ['tracer', 'golfGps'], art: phonePair(`${FOOTAGE}/golf-dusk.jpg`, `${GPS_SCREENS}/07-map-shots-hole8.jpg`) },
];
