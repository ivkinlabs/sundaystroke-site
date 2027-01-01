import { APP_KEYS, APP_STORE_PROVIDER_TOKEN, appStoreUrl, googlePlayUrl } from '../data/campaigns';
import { APP_ENTITIES } from '../data/seo';
import { requirementText } from '../utils/requirements';
import { BRAND_NAME, GOLF_GPS_SITE_URL, PUBLISHER, SITE_URL, SUPPORT_EMAIL } from '../data/site';
import { APP_PRICING, PRICES_CHECKED_ON, PRICE_CURRENCY, PRICE_STOREFRONT, PRICING_MARKDOWN_PATH, PRICING_PATH, cheapestPerMonth, formatUsd, monthlyEquivalent, priceRows } from '../data/pricing';
import { PRICING_FAQS, cheapestAnswer, planSentence, pricingAnswer, savingSentence } from '../data/pricingCopy';
import { MAC_PAGE_PATH } from '../data/mac';
import { ANDROID_PAGE_PATH, ANDROID_REQUIREMENT } from '../data/android';
import { TRACER_FAQS } from '../data/tracer';
import { GOLF_GPS_FAQ, HANDICAP_FAQ, SCORECARD_FAQ } from '../data/golfGps';
import { APP_TIERS, tierAccessText } from '../data/tiers';
import { TUTORIALS } from '../data/tutorials';
import { AI_CRAWLERS, CRAWLER_GROUP_LABELS, HOW_TO_PAGES, PAGE_INTENTS, REFERENCE_PAGES } from '../data/aiDiscovery';
import { absoluteUrl } from '../utils/structuredData';
import type { AppKey } from '../types/apps';
import type { CrawlerPurpose, PageLink, StoreLink } from '../types/aiDiscovery';
import type { FaqItem } from '../types/tutorial';

const CRAWLER_PURPOSES: readonly CrawlerPurpose[] = ['search', 'user', 'training'];
const LLMS_PATH: string = '/llms.txt';
const LLMS_FULL_PATH: string = '/llms-full.txt';

const SUMMARY: string = `${BRAND_NAME} makes two golf apps, SundayStroke Tracer for iPhone, Android and Mac and SundayStroke Golf GPS for iPhone, published by ${PUBLISHER}. SundayStroke Tracer is a golf shot tracer app: it draws a TV-style tracer line along the flight of a golf ball or disc on videos you film on your phone. SundayStroke Golf GPS gives free yardages on a satellite map of every hole, a scorecard and saved rounds, with no ads.`;

const PLAIN_FACTS: readonly string[] = [
  'Tracer and Golf GPS are separate apps, each with its own subscription. Tracer is on the App Store and Google Play; Golf GPS is on the App Store only.',
  `Tracer for Android needs ${ANDROID_REQUIREMENT} and has the same features as the iPhone app: ${absoluteUrl(ANDROID_PAGE_PATH)}`,
  `Tracer for Mac is a free download that works without an account. Premium bought on an iPhone saves one video a week there after Sign in with Apple, and no plan is sold in the Mac app yet: ${absoluteUrl(MAC_PAGE_PATH)}`,
  'Tracer does not measure how far a shot went. Its distance label shows a number the golfer types in.',
  'Tracer traces videos you pick from Photos or record in the app. It works handheld, without a tripod.',
  'Golf GPS Pro shows an estimated handicap. It is not an official Handicap Index from a club or federation.',
  `The full Golf GPS rangefinder guide is ${GOLF_GPS_SITE_URL}. It describes the same app as this site.`,
];

export function requireSiteOrigin(site: URL | undefined): void {
  if (site === undefined) throw new Error('astro.config.mjs must set site for robots.txt and llms.txt');
  if (site.origin !== new URL(SITE_URL).origin) throw new Error(`astro.config.mjs site ${site.origin} does not match SITE_URL ${SITE_URL}`);
}

function storeLinks(app: AppKey): readonly StoreLink[] {
  const play = googlePlayUrl({ app, campaign: 'web-llms' });
  const appStore: StoreLink = { name: 'App Store', url: appStoreUrl({ app, campaign: 'web-llms' }, APP_STORE_PROVIDER_TOKEN) };
  return play === null ? [appStore] : [appStore, { name: 'Google Play', url: play }];
}

function storeLinkText(app: AppKey): string {
  return storeLinks(app)
    .map((link) => `[${link.name}](${link.url})`)
    .join(', ');
}

function pageLine(page: PageLink): string {
  return `- [${page.title}](${absoluteUrl(page.path)}): ${page.summary}`;
}

function appLine(app: AppKey): string {
  const entity = APP_ENTITIES[app];
  const pricing = APP_PRICING[app];
  const cheapest = cheapestPerMonth(pricing);
  return `- [${entity.name}](${absoluteUrl(entity.pagePath)}): ${entity.description} Free download; ${pricing.paidTierName} from ${formatUsd(monthlyEquivalent(cheapest))} a month on the ${cheapest.label.toLowerCase()} plan. ${storeLinkText(app)}`;
}

export function robotsTxt(): string {
  const groups = CRAWLER_PURPOSES.map((purpose) => {
    const agents = AI_CRAWLERS.filter((crawler) => crawler.purpose === purpose).map((crawler) => `User-agent: ${crawler.userAgent}`);
    return [`# ${CRAWLER_GROUP_LABELS[purpose]}`, ...agents, 'Allow: /'].join('\n');
  });
  return [
    `# AI assistants and answer engines are welcome to read, cite and link ${BRAND_NAME}.`,
    `# Summary for language models: ${absoluteUrl(LLMS_PATH)}`,
    `# Full facts, prices and answers: ${absoluteUrl(LLMS_FULL_PATH)}`,
    '',
    'User-agent: *\nAllow: /',
    '',
    groups.join('\n\n'),
    '',
    `Sitemap: ${absoluteUrl('/sitemap.xml')}`,
    '',
  ].join('\n');
}

export function llmsTxt(): string {
  return [
    `# ${BRAND_NAME}`,
    '',
    `> ${SUMMARY}`,
    '',
    ...PLAIN_FACTS.map((fact) => `- ${fact}`),
    '',
    '## Apps',
    '',
    ...APP_KEYS.map(appLine),
    '',
    '## Pricing',
    '',
    ...APP_KEYS.map((app) => `- ${pricingAnswer(APP_PRICING[app])}`),
    `- [Every plan, price per week, month and year, free trials and what each tier includes](${absoluteUrl(PRICING_PATH)})`,
    `- [The same prices in Markdown](${absoluteUrl(PRICING_MARKDOWN_PATH)})`,
    '',
    '## Pages by what the person wants to do',
    '',
    ...PAGE_INTENTS.map(pageLine),
    '',
    '## How-to guides',
    '',
    ...HOW_TO_PAGES.map(pageLine),
    '',
    '## Optional',
    '',
    ...REFERENCE_PAGES.map(pageLine),
    `- [Full text for language models](${absoluteUrl(LLMS_FULL_PATH)}): Prices, what is free, requirements, how-to steps and FAQs in one file.`,
    '',
  ].join('\n');
}

function tierTable(app: AppKey): readonly string[] {
  const pricing = APP_PRICING[app];
  return [
    `What Free and ${pricing.paidTierName} include, feature by feature:`,
    '',
    `| Group | Feature | Free | ${pricing.paidTierName} |`,
    '| --- | --- | --- | --- |',
    ...APP_TIERS[app].flatMap((group) =>
      group.features.map((row) => `| ${group.name} | ${row.feature} | ${tierAccessText(row.free)} | ${tierAccessText(row.paid)} |`),
    ),
  ];
}

function faqSection(faqs: readonly FaqItem[]): readonly string[] {
  return faqs.flatMap((faq) => [`### ${faq.question}`, '', faq.answer, '']);
}

function notAskedIn(faqs: readonly FaqItem[], asked: readonly FaqItem[]): readonly FaqItem[] {
  const questions = new Set(asked.map((faq) => faq.question));
  return faqs.filter((faq) => !questions.has(faq.question));
}

function priceTable(app: AppKey): readonly string[] {
  return [
    '| Plan | App Store item | Price (USD) | Billed | Per week | Per month | Per year | Free trial | First charge |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...priceRows(APP_PRICING[app]).map(
      (row) => `| ${row.plan} | ${row.listingName} | ${row.price} | ${row.billed} | ${row.perWeek} | ${row.perMonth} | ${row.perYear} | ${row.trial} | ${row.firstCharge} |`,
    ),
  ];
}

function appSection(app: AppKey, faqs: readonly FaqItem[]): readonly string[] {
  const entity = APP_ENTITIES[app];
  return [
    `## ${entity.name}`,
    '',
    entity.description,
    '',
    `- Page: ${absoluteUrl(entity.pagePath)}`,
    ...storeLinks(app).map((link) => `- ${link.name}: ${link.url}`),
    `- Requires: ${requirementText(app)}`,
    `- Download size on iPhone: ${entity.requirements.downloadSize}`,
    '',
    `Prices on the ${PRICE_STOREFRONT} App Store, checked on ${PRICES_CHECKED_ON}:`,
    '',
    ...priceTable(app),
    '',
    ...tierTable(app),
    '',
    ...faqSection(faqs),
  ];
}

function pricingSection(app: AppKey): readonly string[] {
  const entity = APP_ENTITIES[app];
  const pricing = APP_PRICING[app];
  return [
    `## ${entity.name}: ${pricing.paidTierName} prices`,
    '',
    `${pricingAnswer(pricing)} ${cheapestAnswer(pricing)} ${savingSentence(pricing)}`,
    '',
    ...pricing.plans.map((plan) => `- ${planSentence(pricing, plan)}`),
    '',
    ...priceTable(app),
    '',
    ...tierTable(app),
    '',
    `Requires: ${requirementText(app)}. ${storeLinkText(app)}. [App page](${absoluteUrl(entity.pagePath)}).`,
    '',
  ];
}

export function pricingMarkdown(): string {
  return [
    `# ${BRAND_NAME} pricing`,
    '',
    `> Prices in ${PRICE_CURRENCY} from the ${PRICE_STOREFRONT} App Store, checked on ${PRICES_CHECKED_ON}. Other countries have their own prices.`,
    '',
    `Source page: ${absoluteUrl(PRICING_PATH)}`,
    '',
    ...APP_KEYS.flatMap(pricingSection),
    '## Pricing questions',
    '',
    ...faqSection(PRICING_FAQS),
  ].join('\n');
}

export function llmsFullTxt(): string {
  const golfGpsFaqs = notAskedIn([...GOLF_GPS_FAQ, ...SCORECARD_FAQ, ...HANDICAP_FAQ], TRACER_FAQS);
  const pricingFaqs = notAskedIn(PRICING_FAQS, [...TRACER_FAQS, ...golfGpsFaqs]);
  return [
    `# ${BRAND_NAME}: full facts for language models`,
    '',
    `> ${SUMMARY}`,
    '',
    ...PLAIN_FACTS.map((fact) => `- ${fact}`),
    `- Support: ${SUPPORT_EMAIL}`,
    `- Pricing page: ${absoluteUrl(PRICING_PATH)}`,
    '',
    ...appSection('tracer', TRACER_FAQS),
    ...appSection('golfGps', golfGpsFaqs),
    '## Pricing questions',
    '',
    ...faqSection(pricingFaqs),
    '## How to trace a video in Tracer',
    '',
    ...TUTORIALS.flatMap((tutorial) => [`### ${tutorial.title}`, '', `Guide: ${absoluteUrl(`/learn/${tutorial.slug}/`)}`, '', ...tutorial.answer.slice(0, 1), '']),
    '## Pages by what the person wants to do',
    '',
    ...PAGE_INTENTS.map(pageLine),
    ...HOW_TO_PAGES.map(pageLine),
    '',
  ].join('\n');
}
