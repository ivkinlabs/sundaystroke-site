import type {
  BrowserSignals,
  Device,
  EventProps,
  EventStamp,
  SiteEvent,
  SiteEventName,
  StoreTap,
  VisitContext,
} from '../types/siteAnalytics';

const CAMPAIGN_PARAMS: readonly string[] = ['utm_source', 'utm_medium', 'utm_campaign'];
const CAMPAIGN_VALUE_LIMIT = 100;
const APP_STORE_HOST = 'apps.apple.com';
const GOOGLE_PLAY_HOST = 'play.google.com';

export function shouldMeasure(siteUrl: string, signals: BrowserSignals): boolean {
  return signals.hostname === new URL(siteUrl).hostname && !signals.webdriver && !signals.optedOut;
}

export function deviceKind(userAgent: string, maxTouchPoints: number): Device {
  if (/\b(?:iPhone|iPod)\b/.test(userAgent)) return 'iphone';
  if (/\biPad\b/.test(userAgent) || (/\bMacintosh\b/.test(userAgent) && maxTouchPoints > 1)) return 'ipad';
  return /\bAndroid\b/.test(userAgent) ? 'android' : 'desktop';
}

function referrerHost(referrer: string, ownHost: string): string {
  if (referrer === '') return 'direct';
  const host = new URL(referrer).hostname.replace(/^www\./, '');
  return host === ownHost ? 'internal' : host;
}

export function visitProps(visit: VisitContext): EventProps {
  const url = new URL(visit.url);
  const props: Record<string, string> = {
    site: url.hostname,
    path: url.pathname,
    referrer_host: referrerHost(visit.referrer, url.hostname),
    device: deviceKind(visit.userAgent, visit.maxTouchPoints),
  };
  for (const param of CAMPAIGN_PARAMS) {
    const value = url.searchParams.get(param);
    if (value !== null && value !== '') props[param] = value.slice(0, CAMPAIGN_VALUE_LIMIT);
  }
  return props;
}

function appStoreTap(url: URL): StoreTap {
  return { store: 'app_store', appId: /\/id(\d+)$/.exec(url.pathname)?.[1] ?? null, campaign: url.searchParams.get('ct') };
}

function googlePlayTap(url: URL): StoreTap {
  const referrer = new URLSearchParams(url.searchParams.get('referrer') ?? '');
  return { store: 'google_play', appId: url.searchParams.get('id'), campaign: referrer.get('utm_campaign') };
}

const STORE_TAPS: Readonly<Record<string, (url: URL) => StoreTap>> = {
  [APP_STORE_HOST]: appStoreTap,
  [GOOGLE_PLAY_HOST]: googlePlayTap,
};

export function storeTapProps(href: string, appNames: Readonly<Record<string, string>>): EventProps | null {
  const url = new URL(href);
  const tap = STORE_TAPS[url.hostname]?.(url);
  if (tap === undefined || tap.appId === null || tap.campaign === null) return null;
  const app = appNames[tap.appId];
  return app === undefined ? null : { app, store: tap.store, store_campaign: tap.campaign };
}

export function siteEvent(event: SiteEventName, props: EventProps, token: string, stamp: EventStamp): SiteEvent {
  return {
    event,
    properties: {
      ...props,
      token,
      time: stamp.seconds,
      distinct_id: stamp.pageViewId,
      $insert_id: stamp.eventId,
      mp_lib: 'web',
    },
  };
}

