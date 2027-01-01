import { SUNDAY_PAGES } from './sunday';
import { TUTORIALS, TUTORIALS_UPDATED } from './tutorials';
import { COMPARISONS_CHECKED_ON } from './comparisons';
import { HANDICAP_GUIDE_UPDATED } from './whsSources';
import { PRICES_CHECKED_ON, PRICING_PATH } from './pricing';
import { isoDate } from '../utils/dates';

export interface SitemapEntry {
  path: string;
  lastmod: string;
}

const STATIC_PAGES: readonly string[] = [
  '/',
  '/tracer/',
  '/tracer/disc-golf/',
  '/android/',
  '/mac/',
  '/golf-gps/',
  '/golf-gps/scorecard/',
  '/golf-gps/handicap/',
  '/learn/',
  '/golf-handicap/',
  '/golf-handicap/calculator/',
  '/compare/tracer/',
  '/compare/golf-gps/',
  PRICING_PATH,
  '/sunday/',
  '/privacy',
  '/terms',
  '/refunds',
  '/support',
  '/community',
  '/manual-tracing',
  '/survey',
];

function lastmodFor(path: string): string {
  if (path === '/golf-handicap/' || path === '/golf-handicap/calculator/') return isoDate(HANDICAP_GUIDE_UPDATED);
  if (path.startsWith('/learn/')) return isoDate(TUTORIALS_UPDATED);
  if (path === PRICING_PATH) return isoDate(PRICES_CHECKED_ON);
  if (path.startsWith('/compare/')) return isoDate(COMPARISONS_CHECKED_ON);
  const issue = SUNDAY_PAGES.find((page) => path === `/sunday/${page.slug}/`);
  if (issue !== undefined) return isoDate(issue.date);
  return '';
}

export function sitemapEntries(): readonly SitemapEntry[] {
  return sitemapPaths().map((path) => ({ path, lastmod: lastmodFor(path) }));
}

export function sitemapPaths(): readonly string[] {
  return [
    ...STATIC_PAGES,
    ...TUTORIALS.map((tutorial) => `/learn/${tutorial.slug}/`),
    ...SUNDAY_PAGES.map((issue) => `/sunday/${issue.slug}/`),
  ];
}
