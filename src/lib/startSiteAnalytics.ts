import type { EventProps, SiteAnalyticsConfig, SiteEventName } from '../types/siteAnalytics';
import { shouldMeasure, siteEvent, storeTapProps, visitProps } from './siteAnalytics';

const TRACK_URL = 'https://api.mixpanel.com/track?ip=0';

function hasOptedOut(): boolean {
  return navigator.doNotTrack === '1' || ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl === true);
}

export function startSiteAnalytics(config: SiteAnalyticsConfig): void {
  const signals = { hostname: location.hostname, webdriver: navigator.webdriver, optedOut: hasOptedOut() };
  if (!shouldMeasure(config.siteUrl, signals)) return;

  const pageViewId = crypto.randomUUID();
  const visit = visitProps({
    url: location.href,
    referrer: document.referrer,
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
  });

  const send = (event: SiteEventName, props: EventProps): void => {
    const stamp = { pageViewId, eventId: crypto.randomUUID(), seconds: Math.floor(Date.now() / 1000) };
    const body = new URLSearchParams({ data: JSON.stringify([siteEvent(event, props, config.token, stamp)]) });
    fetch(TRACK_URL, { method: 'POST', body, keepalive: true, credentials: 'omit', mode: 'no-cors' }).catch(() => undefined);
  };

  send('site_page_viewed', visit);
  document.addEventListener('click', (click) => {
    const link = click.target instanceof Element ? click.target.closest('a') : null;
    const tap = link === null || link.href === '' ? null : storeTapProps(link.href, config.appNames);
    if (tap !== null) send('site_store_tapped', { ...visit, ...tap });
  });
}
