import { describe, expect, it } from 'vitest';
import { endCardDestination } from './endCard';

const IPHONE: string =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const IPAD_DESKTOP_MODE: string =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
const ANDROID: string =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

describe('endCardDestination', () => {
  it('sends an iPhone to the Tracer listing with the endcard campaign and the provider token', () => {
    expect(endCardDestination(IPHONE, 5, '123456')).toBe(
      'https://apps.apple.com/app/apple-store/id6821717424?pt=123456&ct=endcard&mt=8',
    );
  });

  it('sends an iPad that asks for the desktop site to the Tracer listing', () => {
    expect(endCardDestination(IPAD_DESKTOP_MODE, 5, '123456')).toBe(
      'https://apps.apple.com/app/apple-store/id6821717424?pt=123456&ct=endcard&mt=8',
    );
  });

  it('sends a Mac to the Tracer page', () => {
    expect(endCardDestination(IPAD_DESKTOP_MODE, 0, '123456')).toBe('/tracer/');
  });

  it('sends an Android phone to the Google Play listing with the endcard campaign', () => {
    expect(endCardDestination(ANDROID, 5, '123456')).toBe(
      'https://play.google.com/store/apps/details?id=com.sundaystroke.app&referrer=utm_source%3Dsundaystroke.com%26utm_medium%3Dweb%26utm_campaign%3Dendcard',
    );
  });
});
