import { describe, expect, it } from 'vitest';
import { APP_STORE_PROVIDER_TOKEN, appStoreUrl, googlePlayUrl, requireGooglePlayUrl, smartAppBannerContent } from './campaigns';
import type { GolfGpsCampaign, StoreTarget, TracerCampaign } from '../types/apps';

const TRACER_CAMPAIGNS: Readonly<Record<TracerCampaign, true>> = {
  endcard: true,
  'web-tracer-hub': true,
  'web-tracer-home': true,
  'web-tracer-discgolf': true,
  'web-tracer-howto': true,
  'web-tracer-mac': true,
  'web-tracer-android': true,
  'web-compare': true,
  'web-pricing': true,
  'web-llms': true,
};

const GOLF_GPS_CAMPAIGNS: Readonly<Record<GolfGpsCampaign, true>> = {
  'web-gps-hub': true,
  'web-gps-home': true,
  'web-gps-scorecard': true,
  'web-gps-handicap': true,
  'web-compare': true,
  'web-pricing': true,
  'web-llms': true,
};

const EVERY_TARGET: readonly StoreTarget[] = [
  ...(Object.keys(TRACER_CAMPAIGNS) as TracerCampaign[]).map((campaign): StoreTarget => ({ app: 'tracer', campaign })),
  ...(Object.keys(GOLF_GPS_CAMPAIGNS) as GolfGpsCampaign[]).map((campaign): StoreTarget => ({ app: 'golfGps', campaign })),
];

describe('APP_STORE_PROVIDER_TOKEN', () => {
  it('is the provider token from App Store Connect', () => {
    expect(APP_STORE_PROVIDER_TOKEN).toMatch(/^\d+$/);
  });
});

describe('appStoreUrl', () => {
  it.each(EVERY_TARGET)('carries a non-empty pt and the campaign for $app $campaign', (target) => {
    const params = new URL(appStoreUrl(target, APP_STORE_PROVIDER_TOKEN)).searchParams;
    expect(params.get('pt')).toBe(APP_STORE_PROVIDER_TOKEN);
    expect(params.get('pt')).not.toBe('');
    expect(params.get('ct')).toBe(target.campaign);
    expect(params.get('mt')).toBe('8');
  });

  it('puts the provider token first', () => {
    expect(appStoreUrl({ app: 'golfGps', campaign: 'web-gps-handicap' }, '123456')).toBe(
      'https://apps.apple.com/app/apple-store/id6762449303?pt=123456&ct=web-gps-handicap&mt=8',
    );
  });

  it('opens the Disc golf custom product page from the disc golf page', () => {
    const params = new URL(appStoreUrl({ app: 'tracer', campaign: 'web-tracer-discgolf' }, '123456')).searchParams;
    expect(params.get('ppid')).toBe('12db2d05-b290-480e-9965-d5b008e0a484');
    expect(params.get('ct')).toBe('web-tracer-discgolf');
  });

  it('opens the default product page from every other campaign', () => {
    const others = EVERY_TARGET.filter((target) => target.campaign !== 'web-tracer-discgolf');
    for (const target of others) {
      expect(new URL(appStoreUrl(target, '123456')).searchParams.has('ppid')).toBe(false);
    }
  });

  it('refuses an empty provider token', () => {
    expect(() => appStoreUrl({ app: 'tracer', campaign: 'web-tracer-howto' }, '')).toThrow();
  });
});

describe('smartAppBannerContent', () => {
  it('carries the provider token and the campaign', () => {
    expect(smartAppBannerContent({ app: 'tracer', campaign: 'web-tracer-home' }, '123456', 'https://sundaystroke.com/tracer/')).toBe(
      'app-id=6821717424, affiliate-data=pt=123456&ct=web-tracer-home, app-argument=https://sundaystroke.com/tracer/',
    );
  });

  it('refuses an empty provider token or a non-https argument', () => {
    expect(() => smartAppBannerContent({ app: 'golfGps', campaign: 'web-gps-home' }, '', 'https://sundaystroke.com/')).toThrow();
    expect(() => smartAppBannerContent({ app: 'golfGps', campaign: 'web-gps-home' }, '123456', 'http://sundaystroke.com/')).toThrow();
  });
});

describe('googlePlayUrl', () => {
  it('carries the campaign in the referrer Play Console reads', () => {
    const params = new URL(requireGooglePlayUrl({ app: 'tracer', campaign: 'web-tracer-android' })).searchParams;
    const referrer = new URLSearchParams(params.get('referrer') ?? '');
    expect(params.get('id')).toBe('com.sundaystroke.app');
    expect(referrer.get('utm_source')).toBe('sundaystroke.com');
    expect(referrer.get('utm_campaign')).toBe('web-tracer-android');
  });

  it('has no link for an app that is not on Google Play', () => {
    expect(googlePlayUrl({ app: 'golfGps', campaign: 'web-gps-home' })).toBeNull();
    expect(() => requireGooglePlayUrl({ app: 'golfGps', campaign: 'web-gps-home' })).toThrow('not on Google Play');
  });
});
