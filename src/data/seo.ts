import type { AppKey } from '../types/apps';
import type { AppEntity, SocialImage } from '../types/seo';

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

function og(file: string, alt: string): SocialImage {
  return { path: `/og/${file}.png`, alt, width: OG_WIDTH, height: OG_HEIGHT };
}

export const TRACER_IMAGE: SocialImage = og('tracer', 'SundayStroke Tracer draws the flight of a golf ball onto an iPhone video');
export const DISC_IMAGE: SocialImage = og('disc', 'SundayStroke Tracer is a disc golf shot tracer that draws the flight of a throw on iPhone');
export const GOLF_GPS_IMAGE: SocialImage = og('gps', 'SundayStroke Golf GPS shows the yardage before you swing');
export const DEFAULT_IMAGE: SocialImage = og('home', 'SundayStroke golf apps for iPhone: yardage before the swing and the flight after');

export const PAGE_IMAGES: Readonly<Record<string, SocialImage>> = {
  '/': DEFAULT_IMAGE,
  '/tracer/': TRACER_IMAGE,
  '/tracer/disc-golf/': DISC_IMAGE,
  '/mac/': og('mac', 'SundayStroke Tracer for Mac draws the flight of a golf ball or disc on your Mac videos'),
  '/golf-gps/': GOLF_GPS_IMAGE,
  '/golf-gps/scorecard/': og('scorecard', 'Keep score and save the round in SundayStroke Golf GPS'),
  '/golf-gps/handicap/': og('gps-handicap', 'Follow an estimated handicap in SundayStroke Golf GPS'),
  '/learn/': og('learn', 'Tutorials for tracing a golf shot or a disc flight on iPhone'),
  '/learn/film-a-golf-ball-flight/': og('learn-golf', 'How to put a tracer on a golf shot video on iPhone with SundayStroke Tracer'),
  '/learn/film-a-disc-flight/': og('learn-disc', 'How to trace a disc golf throw on iPhone with SundayStroke Tracer'),
  '/learn/fix-a-trace-by-hand/': og('learn-fix', 'How to fix a tracer line by hand in SundayStroke Tracer'),
  '/golf-handicap/': og('handicap', 'How a golf handicap is calculated under the World Handicap System'),
  '/golf-handicap/calculator/': og('calculator', 'Estimate a golf handicap from your 18-hole rounds'),
  '/compare/tracer/': og('compare-tracer', 'Golf ball tracer apps for iPhone compared'),
  '/compare/golf-gps/': og('compare-gps', 'Free golf GPS apps for iPhone compared'),
  '/pricing/': og('pricing', 'SundayStroke Tracer Premium and Golf GPS Pro prices'),
  '/sunday/': og('sunday', 'The Sunday post, a short weekly golf read from SundayStroke'),
  '/sunday/2026-11-01/': og('sunday-2026-11-01', 'The Sunday post, issue 1, 1 November 2026'),
  '/sunday/2026-11-22/': og('sunday-2026-11-22', 'The Sunday post, issue 2, 22 November 2026'),
  '/sunday/2026-11-29/': og('sunday-2026-11-29', 'The Sunday post, issue 3, 29 November 2026'),
  '/sunday/2026-12-06/': og('sunday-2026-12-06', 'The Sunday post, issue 4, 6 December 2026'),
  '/support': og('support', 'Support for SundayStroke Tracer'),
  '/manual-tracing': og('manual', 'How to trace a golf ball or disc by hand in SundayStroke Tracer'),
  '/community': og('community', 'Share a video traced with SundayStroke Tracer'),
  '/privacy': og('privacy', 'SundayStroke privacy policy'),
  '/terms': og('terms', 'SundayStroke terms of use'),
};

export const APP_IMAGES: Readonly<Record<AppKey, SocialImage>> = {
  tracer: TRACER_IMAGE,
  golfGps: GOLF_GPS_IMAGE,
};

export const APP_ENTITIES: Readonly<Record<AppKey, AppEntity>> = {
  tracer: {
    name: 'SundayStroke Tracer',
    description: 'A golf ball tracer app for iPhone. Draws a TV-style tracer line along the flight of a golf ball or disc on the videos you film, with automatic golf ball tracking, a Disc golf shot type that follows a disc and an Other sport shot type for putts.',
    category: 'MultimediaApplication',
    pagePath: '/tracer/',
    image: TRACER_IMAGE,
    requirements: { minimumIos: 'iOS 26.0', downloadSize: '284.6 MB' },
  },
  golfGps: {
    name: 'SundayStroke Golf GPS',
    description: 'Free GPS yardages to your Target and the pin on a satellite map of every hole, a scorecard and every round saved. Golf GPS Pro adds an estimated handicap, stats and shot tracking.',
    category: 'SportsApplication',
    pagePath: '/golf-gps/',
    image: GOLF_GPS_IMAGE,
    requirements: { minimumIos: 'iOS 16.4', downloadSize: '83.1 MB' },
  },
};

export const CRUMB_LABELS: Readonly<Record<string, string>> = {
  '/tracer/': 'Tracer',
  '/tracer/disc-golf/': 'Disc golf',
  '/mac/': 'Tracer for Mac',
  '/golf-gps/': 'Golf GPS',
  '/golf-gps/scorecard/': 'Scorecard',
  '/golf-gps/handicap/': 'Handicap tracker',
  '/learn/': 'Learn',
  '/golf-handicap/': 'Golf handicap',
  '/golf-handicap/calculator/': 'Calculator',
  '/compare/tracer/': 'Tracer apps compared',
  '/compare/golf-gps/': 'Golf GPS apps compared',
  '/pricing/': 'Pricing',
  '/sunday/': 'The Sunday post',
};
