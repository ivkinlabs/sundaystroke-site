export type AppKey = 'tracer' | 'golfGps';

export type StoreKey = 'appStore' | 'googlePlay';

type SharedCampaign = 'web-compare' | 'web-pricing' | 'web-llms';

export type TracerCampaign = 'endcard' | 'web-tracer-hub' | 'web-tracer-home' | 'web-tracer-discgolf' | 'web-tracer-howto' | 'web-tracer-mac' | 'web-tracer-android' | SharedCampaign;

export type GolfGpsCampaign = 'web-gps-hub' | 'web-gps-home' | 'web-gps-scorecard' | 'web-gps-handicap' | SharedCampaign;

export type Campaign = TracerCampaign | GolfGpsCampaign;

export type StoreTarget =
  | { app: 'tracer'; campaign: TracerCampaign }
  | { app: 'golfGps'; campaign: GolfGpsCampaign };

export interface GooglePlayListing {
  packageName: string;
  minimumAndroid: string;
}

export interface AppListing {
  name: string;
  appStoreId: string;
  googlePlay: GooglePlayListing | null;
}

export interface StoreButton {
  href: string;
  badge: string;
  alt: string;
  width: number;
}
