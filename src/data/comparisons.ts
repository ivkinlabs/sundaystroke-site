import { sitePath } from '../utils/paths';
import { APP_STORE_PROVIDER_TOKEN, appStoreUrl } from './campaigns';
import type { ComparisonTableData, SourcedCell } from '../types/comparison';

export const COMPARISONS_PUBLISHED: string = '28 October 2026';
export const COMPARISONS_CHECKED_ON: string = '30 October 2026';
export const GOLF_GPS_COMPARISON_CHECKED_ON: string = '6 December 2026';
export const APP_STORE_SEARCH_API_URL: string = 'https://performance-partners.apple.com/search-api';

export function listingUrl(appStoreId: string): string {
  return `https://apps.apple.com/us/app/id${appStoreId}`;
}

const LISTING: string = 'listing';

function ours(text: string, sourceLabel: string, sourceUrl: string): SourcedCell {
  return { text, ours: true, sourceLabel, sourceUrl };
}

function theirs(text: string, appStoreId: string): SourcedCell {
  return { text, ours: false, sourceLabel: LISTING, sourceUrl: listingUrl(appStoreId) };
}

const NOT_IN_LISTING: string = 'Not mentioned in its listing';

export const TRACER_LISTING_URL: string = appStoreUrl({ app: 'tracer', campaign: 'web-compare' }, APP_STORE_PROVIDER_TOKEN);
export const GOLF_GPS_LISTING_URL: string = appStoreUrl({ app: 'golfGps', campaign: 'web-compare' }, APP_STORE_PROVIDER_TOKEN);

const TRACER_PAGE: string = sitePath('/tracer/');
const DISC_PAGE: string = sitePath('/tracer/disc-golf/');

export const TRACER_RIVALS = {
  visualVertigo: '1140451547',
  golfTracer: '1330717186',
  trackYourShots: '6754361351',
  v1Golf: '349715369',
  smoothSwing: '1514586439',
} as const;

export const TRACER_ADVANTAGES: readonly string[] = [
  'Free curve automatically follows a disc after you select it at release, so one app covers golf and disc golf.',
  'Automatic golf ball tracking is included in the free version.',
  'No tripod is required: the line stays in place when the camera moves.',
  'Adjust a golf trace’s landing point and arc, or add and move Free curve key points.',
];

export const TRACER_TABLE: ComparisonTableData = {
  apps: ['SundayStroke Tracer', "Visual Vertigo's tracer app", 'The Golf Tracer', 'Golf Tracer – Track Your Shots', 'V1 Golf'],
  rows: [
    {
      feature: 'Disc golf flights',
      cells: [
        ours('Yes, and it follows the disc after you select it', 'our disc golf page', DISC_PAGE),
        theirs(NOT_IN_LISTING, TRACER_RIVALS.visualVertigo),
        theirs(NOT_IN_LISTING, TRACER_RIVALS.golfTracer),
        theirs(NOT_IN_LISTING, TRACER_RIVALS.trackYourShots),
        theirs(NOT_IN_LISTING, TRACER_RIVALS.v1Golf),
      ],
    },
    {
      feature: 'Automatic golf ball tracking',
      cells: [
        ours('Yes, free to try', 'our Tracer page', TRACER_PAGE),
        theirs('Yes, in a paid app', TRACER_RIVALS.visualVertigo),
        theirs('Listing describes a manual tracer', TRACER_RIVALS.golfTracer),
        theirs('Detects the start point and impact', TRACER_RIVALS.trackYourShots),
        theirs('Lists ball tracing; doesn’t say which plan includes it', TRACER_RIVALS.v1Golf),
      ],
    },
    {
      feature: 'Cost to start',
      cells: [
        ours('Free download, Premium optional', LISTING, TRACER_LISTING_URL),
        theirs('$5.99 up front', TRACER_RIVALS.visualVertigo),
        theirs('Free download, subscriptions from $0.99 a month', TRACER_RIVALS.golfTracer),
        theirs('Free download, Pro $3.99 or $19.99', TRACER_RIVALS.trackYourShots),
        theirs('Free download, Plus $9.99 a month; Advanced $14.99', TRACER_RIVALS.v1Golf),
      ],
    },
    {
      feature: 'Line stays in place when the camera moves',
      cells: [
        ours('Yes; no tripod required', 'our Tracer page', TRACER_PAGE),
        theirs(NOT_IN_LISTING, TRACER_RIVALS.visualVertigo),
        theirs('Not mentioned; its tips say to keep your phone stable', TRACER_RIVALS.golfTracer),
        theirs(NOT_IN_LISTING, TRACER_RIVALS.trackYourShots),
        theirs(NOT_IN_LISTING, TRACER_RIVALS.v1Golf),
      ],
    },
  ],
};

const GOLF_GPS_PAGE: string = sitePath('/golf-gps/');

export const GPS_RIVALS = {
  birdies: '892700751',
  golfshot: '622851626',
  hole19: '794462227',
  swingU: '332116103',
  golfLogix: '322399059',
} as const;


export const GOLF_GPS_ADVANTAGES: readonly string[] = [
  'No ads, even on the free plan.',
  'A movable Target on the free plan: drag it on the map to see how far you are from it and how far it leaves you to the pin.',
  'Free dashed arcs every 50 yards or meters during the round.',
  'The smallest listed download of the six: 83 MB, against 173 to 551 MB for the others.',
];

export const GOLF_GPS_TABLE: ComparisonTableData = {
  apps: ['SundayStroke Golf GPS', '18Birdies', 'Golfshot', 'Hole19', 'SwingU', 'GolfLogix'],
  rows: [
    {
      feature: 'Ads on the free plan',
      cells: [
        ours('None', 'our Golf GPS page', GOLF_GPS_PAGE),
        theirs('Not stated in its listing', GPS_RIVALS.birdies),
        theirs('Ad-free is listed as a Pro feature', GPS_RIVALS.golfshot),
        theirs('Ad-free is listed as a Premium feature', GPS_RIVALS.hole19),
        theirs('Not stated in its listing', GPS_RIVALS.swingU),
        theirs('Not stated in its listing', GPS_RIVALS.golfLogix),
      ],
    },
    {
      feature: 'Yardage to a target on the hole',
      cells: [
        ours('Free: a Target you drag, with the yardage to it and on to the pin', 'our Golf GPS page', GOLF_GPS_PAGE),
        theirs('Free distances to layups and carries', GPS_RIVALS.birdies),
        theirs('Target and hazard distances are listed as Pro', GPS_RIVALS.golfshot),
        theirs('Free distances to targets', GPS_RIVALS.hole19),
        theirs('Not stated in its listing', GPS_RIVALS.swingU),
        theirs('Not stated in its listing', GPS_RIVALS.golfLogix),
      ],
    },
    {
      feature: 'Distance arcs during a round',
      cells: [
        ours('Free, every 50 yards or meters', 'our Golf GPS page', GOLF_GPS_PAGE),
        theirs('Not stated in its listing', GPS_RIVALS.birdies),
        theirs('Not stated in its listing', GPS_RIVALS.golfshot),
        theirs('Premium; free only in Course Preview', GPS_RIVALS.hole19),
        theirs('Not stated in its listing', GPS_RIVALS.swingU),
        theirs('Not stated in its listing', GPS_RIVALS.golfLogix),
      ],
    },
    {
      feature: 'Listed download size',
      cells: [
        ours('83 MB', LISTING, GOLF_GPS_LISTING_URL),
        theirs('312 MB', GPS_RIVALS.birdies),
        theirs('222 MB', GPS_RIVALS.golfshot),
        theirs('258 MB', GPS_RIVALS.hole19),
        theirs('173 MB', GPS_RIVALS.swingU),
        theirs('551 MB', GPS_RIVALS.golfLogix),
      ],
    },
  ],
};
