import { displayDay } from '../utils/dates';
import { CARD_HEIGHT, CARD_WIDTH } from './cardSize';
import { TEXT_CARDS, sundayCard, textCardPath } from './textCards';
import type { AppKey } from '../types/apps';
import type { TextCard } from '../types/textCard';
import type { AppEntity, SocialImage, SocialImageType } from '../types/seo';

function ogImage(path: string, type: SocialImageType, alt: string): SocialImage {
  return { path, type, alt, width: CARD_WIDTH, height: CARD_HEIGHT };
}

function shareCard(file: string, alt: string): SocialImage {
  return ogImage(`/og/${file}.jpg`, 'image/jpeg', alt);
}

function drawnCard(card: TextCard, alt: string): SocialImage {
  return ogImage(textCardPath(card), 'image/png', alt);
}

function textCard(file: string, alt: string): SocialImage {
  const card = TEXT_CARDS.find((candidate) => candidate.file === file);
  if (card === undefined) throw new Error(`src/data/textCards.ts has no card "${file}"`);
  return drawnCard(card, alt);
}

export const TRACER_IMAGE: SocialImage = shareCard('tracer', 'SundayStroke Tracer draws the flight of a golf ball onto an iPhone video');
export const DISC_IMAGE: SocialImage = shareCard('disc', 'SundayStroke Tracer is a disc golf shot tracer that draws the flight of a throw on iPhone');
export const GOLF_GPS_IMAGE: SocialImage = shareCard('gps', 'SundayStroke Golf GPS shows the yardage before you swing');
export const DEFAULT_IMAGE: SocialImage = shareCard('home', 'Three phones: a traced golf shot, a traced disc golf throw and a Golf GPS hole map with yardages');

export const PAGE_IMAGES: Readonly<Record<string, SocialImage>> = {
  '/': DEFAULT_IMAGE,
  '/tracer/': TRACER_IMAGE,
  '/tracer/disc-golf/': DISC_IMAGE,
  '/android/': shareCard('android', 'SundayStroke Tracer draws the flight of a golf ball or disc on your Android videos'),
  '/mac/': shareCard('mac', 'SundayStroke Tracer for Mac draws the flight of a golf ball or disc on your Mac videos'),
  '/golf-gps/': GOLF_GPS_IMAGE,
  '/golf-gps/scorecard/': shareCard('scorecard', 'Keep score and save the round in SundayStroke Golf GPS'),
  '/golf-gps/handicap/': shareCard('gps-handicap', 'Follow an estimated handicap in SundayStroke Golf GPS'),
  '/learn/': shareCard('learn', 'Tutorials for tracing a golf shot or a disc flight on iPhone'),
  '/learn/film-a-golf-ball-flight/': shareCard('learn-golf', 'How to put a tracer on a golf shot video on iPhone with SundayStroke Tracer'),
  '/learn/film-a-disc-flight/': shareCard('learn-disc', 'How to trace a disc golf throw on iPhone with SundayStroke Tracer'),
  '/learn/fix-a-trace-by-hand/': shareCard('learn-fix', 'How to fix a tracer line by hand in SundayStroke Tracer'),
  '/golf-handicap/': textCard('handicap', 'How a golf handicap is calculated under the World Handicap System'),
  '/golf-handicap/calculator/': textCard('calculator', 'Estimate a golf handicap from your 18-hole rounds'),
  '/compare/tracer/': shareCard('compare-tracer', 'Golf ball tracer apps for iPhone compared'),
  '/compare/golf-gps/': shareCard('compare-gps', 'Free golf GPS apps for iPhone compared'),
  '/pricing/': shareCard('pricing', 'SundayStroke Tracer Premium and Golf GPS Pro prices'),
  '/sunday/': textCard('sunday', 'The Sunday post, a short weekly golf read from SundayStroke'),
  '/survey': textCard('survey', 'A short survey about the SundayStroke apps'),
  '/404': DEFAULT_IMAGE,
  '/support': textCard('support', 'Support for SundayStroke Tracer'),
  '/manual-tracing': textCard('manual', 'How to trace a golf ball or disc by hand in SundayStroke Tracer'),
  '/community': textCard('community', 'Share a video traced with SundayStroke Tracer'),
  '/privacy': textCard('privacy', 'SundayStroke privacy policy'),
  '/terms': textCard('terms', 'SundayStroke terms of use'),
  '/refunds': textCard('refunds', 'SundayStroke refund policy'),
};

const SUNDAY_ISSUE_PATH: RegExp = /^\/sunday\/(\d{4}-\d{2}-\d{2})\/$/;

export function pageImage(path: string): SocialImage {
  const withSlash = path.endsWith('/') ? path : `${path}/`;
  const listed = PAGE_IMAGES[path] ?? PAGE_IMAGES[withSlash];
  if (listed !== undefined) return listed;
  const slug = SUNDAY_ISSUE_PATH.exec(withSlash)?.[1];
  if (slug !== undefined) return drawnCard(sundayCard(slug), `The Sunday post, ${displayDay(slug)}`);
  throw new Error(`${path} has no link preview card. Add one to PAGE_IMAGES in src/data/seo.ts; README.md says how to make it.`);
}

export const APP_ENTITIES: Readonly<Record<AppKey, AppEntity>> = {
  tracer: {
    name: 'SundayStroke Tracer',
    description: 'A golf ball tracer app for iPhone and Android. Draws a TV-style tracer line along the flight of a golf ball or disc on the videos you film, with automatic golf ball tracking, a Disc golf shot type that follows a disc and an Other sport shot type for putts.',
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
  '/android/': 'Tracer for Android',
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
