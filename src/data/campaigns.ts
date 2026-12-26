import type { AppKey, AppListing, Campaign, StoreTarget } from '../types/apps';

export const APP_STORE_PROVIDER_TOKEN: string = '128684569';

export const APP_KEYS: readonly AppKey[] = ['tracer', 'golfGps'];

export const APPS: Readonly<Record<AppKey, AppListing>> = {
  tracer: { name: 'SundayStroke Tracer', appStoreId: '6821717424' },
  golfGps: { name: 'SundayStroke Golf GPS', appStoreId: '6762449303' },
};

const CUSTOM_PRODUCT_PAGES: Readonly<Partial<Record<Campaign, string>>> = {
  'web-tracer-discgolf': '12db2d05-b290-480e-9965-d5b008e0a484',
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

export function smartAppBannerContent(target: StoreTarget, providerToken: string, pageUrl: string): string {
  const page = new URL(pageUrl);
  if (page.protocol !== 'https:') throw new Error(`Smart App Banner argument must be https, got "${pageUrl}"`);
  const affiliate = campaignParams(target.campaign, providerToken).toString();
  return `app-id=${APPS[target.app].appStoreId}, affiliate-data=${affiliate}, app-argument=${page.href}`;
}
