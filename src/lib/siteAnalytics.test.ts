import { describe, expect, it } from 'vitest';
import { deviceKind, shouldMeasure, siteEvent, storeTapProps, visitProps } from './siteAnalytics';

const SITE_URL = 'https://example.golf';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X)';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';
const APP_NAMES = { '123': 'golf_gps', 'golf.example.tracer': 'tracer' };

describe('shouldMeasure', () => {
  const visitor = { hostname: 'example.golf', webdriver: false, optedOut: false };

  it('measures real visitors on the live site only', () => {
    expect(shouldMeasure(SITE_URL, visitor)).toBe(true);
    expect(shouldMeasure(SITE_URL, { ...visitor, hostname: 'localhost' })).toBe(false);
    expect(shouldMeasure(SITE_URL, { ...visitor, webdriver: true })).toBe(false);
  });

  it('leaves out visitors whose browser asks not to be tracked', () => {
    expect(shouldMeasure(SITE_URL, { ...visitor, optedOut: true })).toBe(false);
  });
});

describe('deviceKind', () => {
  it('tells an iPad that calls itself a Mac from a Mac', () => {
    expect(deviceKind(IPHONE, 5)).toBe('iphone');
    expect(deviceKind(MAC, 5)).toBe('ipad');
    expect(deviceKind(MAC, 0)).toBe('desktop');
    expect(deviceKind('Mozilla/5.0 (Linux; Android 16)', 5)).toBe('android');
  });
});

describe('visitProps', () => {
  const visit = { url: `${SITE_URL}/learn/?utm_source=reddit&email=a@b.c`, referrer: '', userAgent: IPHONE, maxTouchPoints: 5 };

  it('keeps the page and campaign, and drops the rest of the query string', () => {
    expect(visitProps(visit)).toEqual({
      site: 'example.golf',
      path: '/learn/',
      referrer_host: 'direct',
      device: 'iphone',
      utm_source: 'reddit',
    });
  });

  it('keeps only the host of a referrer', () => {
    expect(visitProps({ ...visit, referrer: 'https://www.google.com/search?q=golf' }).referrer_host).toBe('google.com');
    expect(visitProps({ ...visit, referrer: `${SITE_URL}/` }).referrer_host).toBe('internal');
  });
});

describe('storeTapProps', () => {
  it('names the app and the campaign App Store Connect reports downloads under', () => {
    expect(storeTapProps('https://apps.apple.com/app/apple-store/id123?pt=9&ct=web-gps-home&mt=8', APP_NAMES)).toEqual({
      app: 'golf_gps',
      store: 'app_store',
      store_campaign: 'web-gps-home',
    });
  });

  it('names the app and the campaign Play Console reports installs under', () => {
    const referrer = encodeURIComponent('utm_source=example.golf&utm_medium=web&utm_campaign=web-tracer-home');
    expect(storeTapProps(`https://play.google.com/store/apps/details?id=golf.example.tracer&referrer=${referrer}`, APP_NAMES)).toEqual({
      app: 'tracer',
      store: 'google_play',
      store_campaign: 'web-tracer-home',
    });
  });

  it('ignores other links and other apps', () => {
    expect(storeTapProps(`${SITE_URL}/learn/`, APP_NAMES)).toBeNull();
    expect(storeTapProps('mailto:a@example.golf', APP_NAMES)).toBeNull();
    expect(storeTapProps('https://apps.apple.com/us/app/other/id999?ct=x', APP_NAMES)).toBeNull();
    expect(storeTapProps('https://play.google.com/store/apps/details?id=golf.example.tracer', APP_NAMES)).toBeNull();
  });
});

describe('siteEvent', () => {
  it('carries the ids and the library name the app metrics need', () => {
    const stamp = { pageViewId: 'visit', eventId: 'event', seconds: 1_800_000_000 };
    expect(siteEvent('site_page_viewed', { path: '/' }, 'token', stamp)).toEqual({
      event: 'site_page_viewed',
      properties: { path: '/', token: 'token', time: 1_800_000_000, distinct_id: 'visit', $insert_id: 'event', mp_lib: 'web' },
    });
  });
});
