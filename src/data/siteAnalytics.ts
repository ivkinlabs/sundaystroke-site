import type { SiteAnalyticsConfig } from '../types/siteAnalytics';
import { APPS } from './campaigns';
import { SITE_ANALYTICS_TOKEN } from './measurement';
import { SITE_URL } from './site';

export const SITE_ANALYTICS: SiteAnalyticsConfig = {
  token: SITE_ANALYTICS_TOKEN,
  siteUrl: SITE_URL,
  appNames: { [APPS.tracer.appStoreId]: 'tracer', [APPS.golfGps.appStoreId]: 'golf_gps' },
};
