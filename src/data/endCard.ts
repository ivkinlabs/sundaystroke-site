import { appStoreUrl, requireGooglePlayUrl } from './campaigns';
import { deviceKind } from '../lib/siteAnalytics';
import type { StoreTarget } from '../types/apps';
import type { Device } from '../types/siteAnalytics';

export const END_CARD_TARGET: StoreTarget = { app: 'tracer', campaign: 'endcard' };
export const END_CARD_DESKTOP_PATH: string = '/tracer/';

export function endCardDestination(userAgent: string, maxTouchPoints: number, providerToken: string): string {
  const device: Device = deviceKind(userAgent, maxTouchPoints);
  switch (device) {
    case 'iphone':
    case 'ipad':
      return appStoreUrl(END_CARD_TARGET, providerToken);
    case 'android':
      return requireGooglePlayUrl(END_CARD_TARGET);
    case 'desktop':
      return END_CARD_DESKTOP_PATH;
    default: {
      const exhaustive: never = device;
      throw new Error(`Unhandled device: ${String(exhaustive)}`);
    }
  }
}
