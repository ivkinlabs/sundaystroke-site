import type { NavLink } from '../types/navigation';
import { sitePath } from '../utils/paths';

export const APP_NAME: string = 'SundayStroke Tracer';
export const PUBLISHER: string = 'Ivkin Labs LLC';
export const APPLE_EULA_URL: string = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
export const APPLE_SUBSCRIPTIONS_HELP_URL: string = 'https://support.apple.com/en-us/118428';
export const GOOGLE_PLAY_TERMS_URL: string = 'https://play.google.com/about/play-terms/';
export const GOOGLE_PLAY_SUBSCRIPTIONS_HELP_URL: string = 'https://support.google.com/googleplay/answer/7018481';
export const APPLE_REFUNDS_URL: string = 'https://reportaproblem.apple.com';
export const PADDLE_BUYER_SUPPORT_URL: string = 'https://paddle.net';
export const PADDLE_BUYER_TERMS_URL: string = 'https://www.paddle.com/legal/checkout-buyer-terms';
export const PADDLE_REFUND_POLICY_URL: string = 'https://www.paddle.com/legal/refund-policy';
export const SUPPORT_EMAIL: string = 'support@sundaystroke.com';
export const PRIVACY_EMAIL: string = 'privacy@sundaystroke.com';
export const LEGAL_EFFECTIVE_DATE: string = '1 January 2027';
export const TERMS_EFFECTIVE_DATE: string = '2 January 2027';
export const PRIVACY_EFFECTIVE_DATE: string = '2 January 2027';
export const GOLF_GPS_SITE_URL: string = 'https://golfgps.ai';
export const AI_ASSISTED_NOTE: string = 'AI-assisted, checked by a person';
export const CONTENT_BYLINE: string = 'The SundayStroke team';

export const HELP_LINKS: readonly NavLink[] = [
  { href: sitePath('/support'), label: 'Support' },
  { href: sitePath('/manual-tracing'), label: 'Manual tracing' },
  { href: sitePath('/community'), label: 'Community' },
];

export const LEGAL_LINKS: readonly NavLink[] = [
  { href: sitePath('/privacy'), label: 'Privacy policy' },
  { href: sitePath('/terms'), label: 'Terms of use' },
  { href: sitePath('/refunds'), label: 'Refund policy' },
];

export const APP_LINKS: readonly NavLink[] = [
  { href: sitePath('/tracer/'), label: 'Tracer' },
  { href: sitePath('/golf-gps/'), label: 'Golf GPS' },
];

export const ANDROID_LINK: NavLink = { href: sitePath('/android/'), label: 'Tracer for Android' };

export const MAC_LINK: NavLink = { href: sitePath('/mac/'), label: 'Tracer for Mac' };

export const CONTENT_LINKS: readonly NavLink[] = [
  { href: sitePath('/learn/'), label: 'Learn' },
  { href: sitePath('/golf-handicap/'), label: 'Handicap' },
  { href: sitePath('/sunday/'), label: 'Sunday' },
];

export const MORE_LINKS: readonly NavLink[] = [
  { href: sitePath('/pricing/'), label: 'Pricing' },
  { href: sitePath('/compare/tracer/'), label: 'Compare tracer apps' },
  { href: sitePath('/compare/golf-gps/'), label: 'Compare golf GPS apps' },
  { href: sitePath('/golf-handicap/calculator/'), label: 'Handicap calculator' },
];

export const NAV_LINKS: readonly NavLink[] = [...APP_LINKS, ...CONTENT_LINKS, { href: sitePath('/support'), label: 'Support' }];

export const FROZEN_PATHS: readonly string[] = ['/privacy', '/terms', '/refunds', '/support', '/community', '/manual-tracing', '/survey'];

export const SITE_URL: string = 'https://sundaystroke.com';
export const BRAND_NAME: string = 'SundayStroke';
