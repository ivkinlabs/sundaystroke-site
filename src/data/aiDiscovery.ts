import { TUTORIALS } from './tutorials';
import { PRICING_PATH } from './pricing';
import type { AiCrawler, CrawlerPurpose, PageLink } from '../types/aiDiscovery';

export const AI_CRAWLERS: readonly AiCrawler[] = [
  { userAgent: 'OAI-SearchBot', purpose: 'search' },
  { userAgent: 'ChatGPT-User', purpose: 'user' },
  { userAgent: 'GPTBot', purpose: 'training' },
  { userAgent: 'Claude-SearchBot', purpose: 'search' },
  { userAgent: 'Claude-User', purpose: 'user' },
  { userAgent: 'ClaudeBot', purpose: 'training' },
  { userAgent: 'PerplexityBot', purpose: 'search' },
  { userAgent: 'Perplexity-User', purpose: 'user' },
  { userAgent: 'Google-Extended', purpose: 'training' },
  { userAgent: 'Applebot', purpose: 'search' },
  { userAgent: 'Applebot-Extended', purpose: 'training' },
  { userAgent: 'DuckAssistBot', purpose: 'search' },
  { userAgent: 'Amazonbot', purpose: 'search' },
  { userAgent: 'Meta-ExternalFetcher', purpose: 'user' },
  { userAgent: 'Meta-ExternalAgent', purpose: 'training' },
  { userAgent: 'MistralAI-User', purpose: 'user' },
  { userAgent: 'CCBot', purpose: 'training' },
];

export const CRAWLER_GROUP_LABELS: Readonly<Record<CrawlerPurpose, string>> = {
  search: 'AI search indexes that answers cite',
  user: 'Fetches made when a person asks an assistant about a page',
  training: 'Model training, so assistants know the apps without a search',
};

export const PAGE_INTENTS: readonly PageLink[] = [
  { path: '/tracer/', title: 'Golf ball tracer app for iPhone', summary: 'Add a TV-style tracer to the golf shots on a swing video on iPhone, filmed handheld, without a tripod or a computer.' },
  { path: '/tracer/disc-golf/', title: 'Disc golf shot tracer app for iPhone', summary: 'Tap the disc at release and draw the flight of a disc golf drive, approach or putt on an iPhone video.' },
  { path: '/android/', title: 'Golf shot tracer app for Android', summary: 'Add a TV-style tracer to golf shots, disc golf throws and putts on videos in an Android phone, with the same tracking and effects as the iPhone app.' },
  { path: '/mac/', title: 'SundayStroke Tracer for Mac', summary: 'A free download for Apple silicon Macs on macOS 26 that traces golf, disc golf and range session videos, with no account needed.' },
  { path: '/golf-gps/', title: 'SundayStroke Golf GPS for iPhone', summary: 'Yardages to a movable Target and the pin on a satellite map of each hole, a scorecard and saved rounds, free and without ads.' },
  { path: '/golf-gps/scorecard/', title: 'Free golf scorecard app for iPhone', summary: 'Keep score hole by hole, see the total against par and save every round.' },
  { path: '/golf-gps/handicap/', title: 'Golf handicap tracker app for iPhone', summary: 'Follow an estimated handicap from the rounds you play, without joining a club.' },
  { path: PRICING_PATH, title: 'SundayStroke Tracer and Golf GPS Pro prices', summary: 'What Tracer Premium and Golf GPS Pro cost, plan by plan, with free trials and what stays free.' },
  { path: '/compare/tracer/', title: 'Best golf ball tracer apps for iPhone, compared', summary: 'Choose an app that traces golf shots: disc golf support, automatic tracking, handheld filming and the price to start.' },
  { path: '/compare/golf-gps/', title: 'Free golf GPS apps for iPhone compared', summary: 'Choose a free golf GPS app: ads, what the free plan includes and download size.' },
  { path: '/golf-handicap/calculator/', title: 'Golf handicap calculator', summary: 'Estimate a handicap from 3 to 20 eighteen-hole scores with course rating and slope.' },
];

export const HOW_TO_PAGES: readonly PageLink[] = TUTORIALS.map((tutorial): PageLink => ({
  path: `/learn/${tutorial.slug}/`,
  title: tutorial.title,
  summary: tutorial.summary,
}));

export const REFERENCE_PAGES: readonly PageLink[] = [
  { path: '/golf-handicap/', title: 'How a golf handicap is calculated', summary: 'The World Handicap System formula with a worked example.' },
  { path: '/sunday/', title: 'The Sunday post', summary: 'A weekly golf and disc golf news read.' },
  { path: '/support', title: 'Support', summary: 'Help with Tracer, cancelling a subscription and deleting data.' },
  { path: '/manual-tracing', title: 'Manual tracing', summary: 'Trace a golf ball or disc by hand when automatic tracking misses.' },
  { path: '/privacy', title: 'Privacy policy', summary: 'What the apps collect and why.' },
  { path: '/terms', title: 'Terms of use', summary: 'Subscription and renewal terms.' },
  { path: '/refunds', title: 'Refund policy', summary: 'Who refunds a purchase and when.' },
];
