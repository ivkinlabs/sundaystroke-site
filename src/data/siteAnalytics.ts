import type { SiteAnalyticsConfig } from '../types/siteAnalytics';
import { APPS, TRACER_ANDROID } from './campaigns';
import { SITE_ANALYTICS_TOKEN } from './measurement';
import { SITE_URL } from './site';

export const SITE_ANALYTICS: SiteAnalyticsConfig = {
  token: SITE_ANALYTICS_TOKEN,
  siteUrl: SITE_URL,
  appNames: { [APPS.tracer.appStoreId]: 'tracer', [APPS.golfGps.appStoreId]: 'golf_gps', [TRACER_ANDROID.packageName]: 'tracer' },
};
