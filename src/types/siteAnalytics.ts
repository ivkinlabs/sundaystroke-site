export type Device = 'iphone' | 'ipad' | 'android' | 'desktop';
export type SiteEventName = 'site_page_viewed' | 'site_store_tapped';
export type Store = 'app_store' | 'google_play';
export type EventProps = Readonly<Record<string, string>>;

export interface SiteAnalyticsConfig {
  readonly token: string;
  readonly siteUrl: string;
  readonly appNames: Readonly<Record<string, string>>;
}

export interface BrowserSignals {
  readonly hostname: string;
  readonly webdriver: boolean;
  readonly optedOut: boolean;
}

export interface VisitContext {
  readonly url: string;
  readonly referrer: string;
  readonly userAgent: string;
  readonly maxTouchPoints: number;
}

export interface EventStamp {
  readonly pageViewId: string;
  readonly eventId: string;
  readonly seconds: number;
}

export interface StoreTap {
  readonly store: Store;
  readonly appId: string | null;
  readonly campaign: string | null;
}

export interface SiteEvent {
  readonly event: SiteEventName;
  readonly properties: Readonly<Record<string, string | number>>;
}
