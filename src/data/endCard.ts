import { appStoreUrl } from './campaigns';
import type { StoreTarget } from '../types/apps';

export const END_CARD_TARGET: StoreTarget = { app: 'tracer', campaign: 'endcard' };
export const END_CARD_DESKTOP_PATH: string = '/tracer/';

const APPLE_MOBILE: RegExp = /\b(?:iPhone|iPod|iPad)\b/;
const TOUCH_MAC: RegExp = /\bMacintosh\b/;

export function opensTheAppStore(userAgent: string, maxTouchPoints: number): boolean {
  return APPLE_MOBILE.test(userAgent) || (TOUCH_MAC.test(userAgent) && maxTouchPoints > 1);
}

export function endCardDestination(userAgent: string, maxTouchPoints: number, providerToken: string): string {
  return opensTheAppStore(userAgent, maxTouchPoints) ? appStoreUrl(END_CARD_TARGET, providerToken) : END_CARD_DESKTOP_PATH;
}
