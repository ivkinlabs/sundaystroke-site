import type { AppKey, AppListing, Campaign, GooglePlayListing, StoreTarget } from '../types/apps';

export const APP_STORE_PROVIDER_TOKEN: string = '128684569';

const GOOGLE_PLAY_SOURCE: string = 'sundaystroke.com';

export const APP_KEYS: readonly AppKey[] = ['tracer', 'golfGps'];

export const TRACER_ANDROID: GooglePlayListing = { packageName: 'com.sundaystroke.app', minimumAndroid: 'Android 10' };

export const APPS: Readonly<Record<AppKey, AppListing>> = {
  tracer: { name: 'SundayStroke Tracer', appStoreId: '6821717424', googlePlay: TRACER_ANDROID },
  golfGps: { name: 'SundayStroke Golf GPS', appStoreId: '6762449303', googlePlay: null },
};

const CUSTOM_PRODUCT_PAGES: Readonly<Partial<Record<Campaign, string>>> = {
  'web-tracer-discgolf': '56c765f8-a172-4c6c-8e85-f765311b4600',
};

function campaignParams(campaign: Campaign, providerToken: string): URLSearchParams {
  if (!/^\d+$/.test(providerToken)) throw new Error(`App Store provider token must be digits, got "${providerToken}"`);
  const params = new URLSearchParams();
  params.set('pt', providerToken);
  params.set('ct', campaign);
  return params;
}

export function appStoreUrl(target: StoreTarget, providerToken: string): string {
  const params = campaignParams(target.campaign, providerToken);
  params.set('mt', '8');
  const productPage = CUSTOM_PRODUCT_PAGES[target.campaign];
  if (productPage !== undefined) params.set('ppid', productPage);
  return `https://apps.apple.com/app/apple-store/id${APPS[target.app].appStoreId}?${params.toString()}`;
}

export function googlePlayUrl(target: StoreTarget): string | null {
  const listing = APPS[target.app].googlePlay;
  if (listing === null) return null;
  const referrer = new URLSearchParams({ utm_source: GOOGLE_PLAY_SOURCE, utm_medium: 'web', utm_campaign: target.campaign });
  const params = new URLSearchParams({ id: listing.packageName, referrer: referrer.toString() });
  return `https://play.google.com/store/apps/details?${params.toString()}`;
}

export function requireGooglePlayUrl(target: StoreTarget): string {
  const url = googlePlayUrl(target);
  if (url === null) throw new Error(`${APPS[target.app].name} is not on Google Play`);
  return url;
}

export function smartAppBannerContent(target: StoreTarget, providerToken: string, pageUrl: string): string {
  const page = new URL(pageUrl);
  if (page.protocol !== 'https:') throw new Error(`Smart App Banner argument must be https, got "${pageUrl}"`);
  const affiliate = campaignParams(target.campaign, providerToken).toString();
  return `app-id=${APPS[target.app].appStoreId}, affiliate-data=${affiliate}, app-argument=${page.href}`;
}
