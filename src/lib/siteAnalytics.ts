import type {
  BrowserSignals,
  Device,
  EventProps,
  EventStamp,
  SiteEvent,
  SiteEventName,
  VisitContext,
} from '../types/siteAnalytics';

const CAMPAIGN_PARAMS: readonly string[] = ['utm_source', 'utm_medium', 'utm_campaign'];
const CAMPAIGN_VALUE_LIMIT = 100;
const STORE_HOST = 'apps.apple.com';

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

export function storeTapProps(href: string, appNames: Readonly<Record<string, string>>): EventProps | null {
  const url = new URL(href);
  const appId = /\/id(\d+)$/.exec(url.pathname)?.[1];
  if (url.hostname !== STORE_HOST || appId === undefined) return null;
  const app = appNames[appId];
  const campaign = url.searchParams.get('ct');
  if (app === undefined || campaign === null) return null;
  return { app, store_campaign: campaign };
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

