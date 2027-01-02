import type { StoreCall } from '../types/article';
import type { AppKey, StoreTarget } from '../types/apps';

export const TRACER_HOWTO_TARGET: StoreTarget = { app: 'tracer', campaign: 'web-tracer-howto' };

export const HANDICAP_TARGET: StoreTarget = { app: 'golfGps', campaign: 'web-gps-handicap' };

export const HOME_BANNER: StoreTarget = { app: 'golfGps', campaign: 'web-gps-hub' };

export const TRACER_COMPARE_TARGET: StoreTarget = { app: 'tracer', campaign: 'web-compare' };

export const GOLF_GPS_COMPARE_TARGET: StoreTarget = { app: 'golfGps', campaign: 'web-compare' };

export const PRICING_TARGETS: Readonly<Record<AppKey, StoreTarget>> = {
  tracer: { app: 'tracer', campaign: 'web-pricing' },
  golfGps: { app: 'golfGps', campaign: 'web-pricing' },
};

export const TRACER_HOWTO_CALLS: readonly StoreCall[] = [
  {
    target: TRACER_HOWTO_TARGET,
    heading: 'Try it on your own video',
    body: 'SundayStroke Tracer traces your golf shots and is free to try on iPhone and Android.',
  },
];

export const HANDICAP_CALLS: readonly StoreCall[] = [
  {
    target: HANDICAP_TARGET,
    heading: 'Let the app do the sums',
    body: 'Golf GPS Pro works out your Estimated Handicap from the rounds you play.',
  },
];

export const TRACER_COMPARE_CALLS: readonly StoreCall[] = [
  { target: { app: 'tracer', campaign: 'web-compare' }, heading: 'Try Tracer', body: 'Traces golf and disc golf shots, free to try on iPhone and Android.' },
];

export const GOLF_GPS_COMPARE_CALLS: readonly StoreCall[] = [
  { target: { app: 'golfGps', campaign: 'web-compare' }, heading: 'Try Golf GPS', body: 'Free GPS yardages and a scorecard on iPhone.' },
];
