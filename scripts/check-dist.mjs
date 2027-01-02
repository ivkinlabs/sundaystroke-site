import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { STORE_LINK, promotionReasons } from '../sunday/promotion.ts';
import { decodeEntities } from '../src/lib/html.ts';
import { isRetiredName, missingUiNames, retiredNamesIn } from '../src/lib/tracerUi.ts';
import { TRACER_STRINGS } from '../src/data/tracerStrings.ts';
import { aiTellsIn, siteTellsIn } from '../src/utils/aiTells.ts';
import { APP_PRICING, formatUsd } from '../src/data/pricing.ts';

const DIST = 'dist';
const SITE_HOST = 'sundaystroke.com';
const FROZEN_PAGES = ['privacy', 'terms', 'refunds', 'support', 'community', 'manual-tracing', 'survey'];
const OUR_APP_IDS = ['6821717424', '6762449303'];
const PRODUCT_PREFIXES = ['index.html', 'tracer/', 'golf-gps/', 'mac/', 'android/'];
const COPY_RULES = [
  { name: 'baseball', pattern: /baseball/i },
];
const CURRENCY = /[$€£¥]\s?\d|\d\s?(?:USD|EUR|GBP)\b/;
const CHECKED_ON = /Checked on \d{1,2} [A-Z][a-z]+ \d{4}/;
const NEWS_PREFIX = 'sunday/';
const NEWS_INDEX = 'sunday/index.html';
const GUIDE_PREFIX = 'learn/';
const MOVED_PAGE = /<meta http-equiv="refresh" content="0; url=([^"]+)"/;
const ARTICLE = /<article\b[^>]*>([\s\S]*?)<\/article>/;
const TRACER_UI_STRINGS = new Set(TRACER_STRINGS.strings);
const HUB_PAGES = ['index.html'];
const TRACER_PAGES = ['learn/', 'tracer/', 'android/', 'compare/tracer/', 'manual-tracing.html', 'support.html', 'community.html'];
const KEY_POINT_PAGES = ['tracer/disc-golf/', 'learn/film-a-disc-flight/'];
const GOLF_ONLY_HANDLES = /\b(?:apex|diamond)\b/i;
const TRACER_DISTANCE = /\b(?:measures?|calculates?|tracks?)\b[^.]{0,40}\bdistance/i;
const SHOWCASE_PAGES = ['index.html', 'android/index.html', 'tracer/index.html', 'tracer/disc-golf/index.html'];
const RETIRED_LOOK_MEDIA = ['/media/learn/golf-result.', '/media/learn/disc-golf-flight.'];
const HERO_VIDEO_PAGE = 'tracer/index.html';
const HERO_VIDEO = '/media/tracer/app-preview.mp4';
const HERO_VIDEO_MAX_BYTES = 3 * 1024 * 1024;
const IMAGE_MAX_BYTES = 250_000;
const RASTER_IMAGE = /\.(?:jpe?g|png|webp|avif|gif)$/i;

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

function isUnder(page, prefixes) {
  return prefixes.some((prefix) => page === prefix || page.startsWith(prefix));
}

const TRACER_SNAPSHOT = `${TRACER_STRINGS.repository}@${TRACER_STRINGS.commit.slice(0, 8)}`;

function retiredNameProblems(page, text) {
  return retiredNamesIn(text).map((name) => `${page}: names "${name}", which ${TRACER_SNAPSHOT} retired`);
}

function missingNameProblem(page, name) {
  if (isRetiredName(name)) return `${page}: names "${name}", which ${TRACER_SNAPSHOT} retired`;
  return `${page}: names "${name}", which ${TRACER_SNAPSHOT} has no string for (npm run sync:tracer-strings refreshes them)`;
}

function tracerUiProblems(page, text) {
  return [...new Set([...retiredNameProblems(page, text), ...missingUiNames(text, TRACER_UI_STRINGS).map((name) => missingNameProblem(page, name))])];
}

function visibleText(html) {
  return html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

function decodedText(html) {
  return visibleText(html)
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function metaContent(html, attribute, name) {
  const tag = html.match(new RegExp(`<meta[^>]+${attribute}="${name}"[^>]*>`));
  if (tag === null) return null;
  const content = tag[0].match(/content="([^"]*)"/);
  return content === null ? null : content[1];
}

function headProblems(page, html, frozen) {
  const found = [];
  const title = html.match(/<title>([^<]*)<\/title>/);
  if (title === null || title[1].trim() === '') found.push(`${page}: no title`);
  const description = metaContent(html, 'name', 'description');
  if (description === null || description.trim() === '') found.push(`${page}: no meta description`);
  const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/);
  if (canonical === null || !canonical[1].startsWith(`https://${SITE_HOST}/`)) found.push(`${page}: no canonical on https://${SITE_HOST}`);
  const image = metaContent(html, 'property', 'og:image');
  if (image === null || !image.startsWith(`https://${SITE_HOST}/`)) found.push(`${page}: no absolute og:image`);
  else if (!resolveInternal(new URL(image).pathname)) found.push(`${page}: og:image is missing ${image}`);
  if (metaContent(html, 'property', 'og:image:width') !== '1200' || metaContent(html, 'property', 'og:image:height') !== '630') {
    found.push(`${page}: og:image is not 1200x630`);
  }
  if (metaContent(html, 'name', 'twitter:card') !== 'summary_large_image') found.push(`${page}: Twitter card is not summary_large_image`);
  if (frozen) return found;
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (blocks.length === 0) found.push(`${page}: no JSON-LD`);
  for (const [, json] of blocks) {
    try {
      const data = JSON.parse(json);
      if (data['@context'] !== 'https://schema.org') found.push(`${page}: JSON-LD without the schema.org context`);
      if (/aggregateRating|reviewCount|ratingValue/.test(json)) found.push(`${page}: JSON-LD claims a rating`);
    } catch {
      found.push(`${page}: JSON-LD does not parse`);
    }
  }
  for (const [, attributes] of html.matchAll(/<time([^>]*)>/g)) {
    if (!/datetime="\d{4}-\d{2}-\d{2}"/.test(attributes)) found.push(`${page}: a date without a machine-readable datetime`);
  }
  return found;
}

function newsProblems(page, html) {
  const article = html.match(ARTICLE);
  if (article === null) return [`${page}: no article`];
  const found = promotionReasons(visibleText(article[1]).replace(/&nbsp;|&#160;/g, ' ')).map((reason) => `${page}: the article ${reason}`);
  for (const [, href] of article[1].matchAll(/href="([^"]+)"/g)) {
    if (STORE_LINK.test(href)) found.push(`${page}: the article links a store, ${href}`);
  }
  if (/<video\b/i.test(article[1])) found.push(`${page}: the article plays a video`);
  return found;
}

function guideProblems(page, html) {
  const article = html.match(ARTICLE);
  if (article === null) return [`${page}: no article`];
  return aiTellsIn(decodedText(article[1])).map((tell) => `${page}: the guide keeps ${tell}`);
}

function pageCopyProblems(page, html) {
  const description = metaContent(html, 'name', 'description') ?? '';
  return siteTellsIn(decodedText(`${html} ${description}`)).map((tell) => `${page}: the copy keeps ${tell}`);
}

function imageProblems() {
  return readdirSync(DIST, { recursive: true })
    .filter((name) => RASTER_IMAGE.test(name))
    .map((name) => ({ name, bytes: statSync(join(DIST, name)).size }))
    .filter(({ bytes }) => bytes > IMAGE_MAX_BYTES)
    .map(({ name, bytes }) => `${name}: the image is ${bytes} bytes, over ${IMAGE_MAX_BYTES}`);
}

function movedProblems(page, html, target) {
  const found = [];
  if (!resolveInternal(target)) found.push(`${page}: moves to a missing page ${target}`);
  const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/);
  if (canonical === null || canonical[1] !== `https://${SITE_HOST}${target}`) found.push(`${page}: a moved page without a canonical on its target`);
  if (!html.includes('name="robots" content="noindex"')) found.push(`${page}: a moved page without noindex`);
  return found;
}

function resolveInternal(href) {
  const path = href.split(/[?#]/)[0];
  if (path === '') return true;
  const target = join(DIST, decodeURIComponent(path));
  if (path.endsWith('/')) return existsSync(join(target, 'index.html'));
  return existsSync(target) || existsSync(`${target}.html`);
}

const problems = [];
const movedFiles = new Set();
const REDIRECT_PAGES = ['404.html', 'faq.html', 'get.html', 'mac/sign-in/index.html', 'mac/checkout/index.html'];
const files = htmlFiles(DIST).filter((file) => !REDIRECT_PAGES.some((name) => relative(DIST, file) === name));

for (const file of files) {
  const page = relative(DIST, file);
  const html = readFileSync(file, 'utf8');
  const moved = page.startsWith(GUIDE_PREFIX) ? html.match(MOVED_PAGE) : null;
  if (moved !== null) {
    movedFiles.add(file);
    problems.push(...movedProblems(page, html, moved[1]));
    continue;
  }
  const text = visibleText(html);
  const frozen = FROZEN_PAGES.some((name) => page === `${name}.html`);

  problems.push(...headProblems(page, html, frozen));

  for (const rule of COPY_RULES) {
    if (rule.pattern.test(html)) problems.push(`${page}: contains ${rule.name}`);
  }
  if (isUnder(page, PRODUCT_PREFIXES) && CURRENCY.test(text)) {
    problems.push(`${page}: shows a currency amount`);
  }
  if (page.startsWith(NEWS_PREFIX)) problems.push(...newsProblems(page, html));
  if (isUnder(page, TRACER_PAGES)) problems.push(...tracerUiProblems(page, decodeEntities(text)));
  if (HUB_PAGES.includes(page)) problems.push(...retiredNameProblems(page, decodeEntities(text)));
  if (isUnder(page, KEY_POINT_PAGES) && GOLF_ONLY_HANDLES.test(text)) problems.push(`${page}: names the apex or the diamond, which only a golf trace has`);
  if (page.startsWith(GUIDE_PREFIX)) problems.push(...guideProblems(page, html));
  if (!frozen && (!page.startsWith(NEWS_PREFIX) || page === NEWS_INDEX)) problems.push(...pageCopyProblems(page, html));
  if (isUnder(page, ['tracer/', 'android/']) && TRACER_DISTANCE.test(text)) problems.push(`${page}: says Tracer measures distance`);
  if (page.startsWith('compare/') && !CHECKED_ON.test(text)) problems.push(`${page}: no "Checked on" date`);
  if (!html.includes('static.cloudflareinsights.com/beacon.min.js') || !html.includes('data-cf-beacon')) problems.push(`${page}: no analytics beacon`);
  if (!html.includes('name="google-site-verification"')) problems.push(`${page}: no verification meta`);

  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    const ourStoreLink = href.includes('apps.apple.com') && OUR_APP_IDS.some((id) => href.includes(`id${id}`));
    if (ourStoreLink && (!/[?&]pt=\d+/.test(href) || !/[?&](?:amp;)?ct=web-[a-z-]+/.test(href) || !href.includes('mt=8'))) {
      problems.push(`${page}: untagged App Store link ${href}`);
    }
    if (href.includes('play.google.com/store/apps') && !/[?&](?:amp;)?referrer=[^"]*utm_campaign%3Dweb-[a-z-]+/.test(href)) problems.push(`${page}: untagged Google Play link ${href}`);
    if (href.startsWith('/') && !href.startsWith('//') && !resolveInternal(href)) problems.push(`${page}: broken link ${href}`);
    if (href.startsWith(`https://${SITE_HOST}/`) && !resolveInternal(new URL(href).pathname)) problems.push(`${page}: broken link ${href}`);
  }
  for (const [, src] of html.matchAll(/<(?:source|img)[^>]+src="(\/[^"]+)"/g)) {
    if (!resolveInternal(src)) problems.push(`${page}: missing media ${src}`);
  }
}

problems.push(...imageProblems());
problems.push(...pageCopyProblems('404.html', readFileSync(join(DIST, '404.html'), 'utf8')));

const endCardPage = readFileSync(join(DIST, 'get.html'), 'utf8');
if (!/href="https:\/\/apps\.apple\.com\/app\/apple-store\/id6821717424\?pt=\d+&(?:amp;)?ct=endcard&(?:amp;)?mt=8"/.test(endCardPage)) {
  problems.push('get.html: no Tracer App Store link with the endcard campaign');
}
if (!/href="https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.sundaystroke\.app&(?:amp;)?referrer=[^"]*utm_campaign%3Dendcard"/.test(endCardPage)) {
  problems.push('get.html: no Tracer Google Play link with the endcard campaign');
}
if (!endCardPage.includes('name="robots" content="noindex"')) problems.push('get.html: the redirect page is indexable');

const macSignInPage = readFileSync(join(DIST, 'mac/sign-in/index.html'), 'utf8');
if (!macSignInPage.includes('name="robots" content="noindex"')) problems.push('mac/sign-in: the sign-in return page is indexable');
if (macSignInPage.includes('cloudflareinsights')) problems.push('mac/sign-in: the sign-in return page loads analytics');

const macCheckoutPage = readFileSync(join(DIST, 'mac/checkout/index.html'), 'utf8');
if (!macCheckoutPage.includes('name="robots" content="noindex"')) problems.push('mac/checkout: the checkout page is indexable');
if (macCheckoutPage.includes('cloudflareinsights')) problems.push('mac/checkout: the checkout page loads analytics');
if (!macCheckoutPage.includes('src="https://cdn.paddle.com/paddle/v2/paddle.js"')) problems.push('mac/checkout: the checkout page does not load Paddle.js');

for (const page of FROZEN_PAGES) {
  if (!existsSync(join(DIST, `${page}.html`))) problems.push(`frozen page /${page} is not served at its exact URL`);
}

const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  if (!resolveInternal(new URL(loc).pathname)) problems.push(`sitemap lists a missing page ${loc}`);
}
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc).pathname));
for (const file of files) {
  const page = `/${relative(DIST, file)}`.replace(/index\.html$/, '').replace(/\.html$/, '');
  if (movedFiles.has(file) === listed.has(page)) problems.push(`sitemap ${listed.has(page) ? 'lists a moved page' : 'does not list'} ${page}`);
}
const robots = readFileSync(join(DIST, 'robots.txt'), 'utf8');
if (!robots.includes(`https://${SITE_HOST}/sitemap.xml`)) problems.push('robots.txt does not name the sitemap');
if (/^Disallow:\s*\/\s*$/m.test(robots)) problems.push('robots.txt blocks the whole site for a crawler');
if (!robots.includes(`https://${SITE_HOST}/llms.txt`)) problems.push('robots.txt does not point to llms.txt');

function priceProblems(name, text) {
  return Object.values(APP_PRICING).flatMap((pricing) =>
    pricing.plans
      .filter((plan) => !text.includes(formatUsd(plan.priceUsd)))
      .map((plan) => `${name}: no price for ${pricing.paidTierName} ${plan.label}`),
  );
}

for (const name of ['llms.txt', 'llms-full.txt', 'pricing.md']) {
  if (!existsSync(join(DIST, name))) {
    problems.push(`${name} is missing`);
    continue;
  }
  const text = readFileSync(join(DIST, name), 'utf8');
  problems.push(...priceProblems(name, text));
  for (const [, path] of text.matchAll(/https:\/\/sundaystroke\.com(\/[^\s)#]*)/g)) {
    if (!resolveInternal(path)) problems.push(`${name}: links a missing page ${path}`);
  }
}

const pricingPage = readFileSync(join(DIST, 'pricing/index.html'), 'utf8');
problems.push(...priceProblems('pricing/index.html', decodedText(pricingPage)));
if (!CHECKED_ON.test(decodedText(pricingPage))) problems.push('pricing/index.html: no "Checked on" date');
if (!/<link rel="alternate" type="text\/markdown" href="\/pricing\.md"/.test(pricingPage)) problems.push('pricing/index.html: does not link its Markdown version');
if (!pricingPage.includes('"billingDuration":"P1Y"')) problems.push('pricing/index.html: offers have no billing period');

const BANNER_PAGES = {
  'index.html': '6762449303',
  'tracer/index.html': '6821717424',
  'golf-gps/index.html': '6762449303',
  'golf-handicap/index.html': '6762449303',
  'learn/index.html': '6821717424',
  'support.html': '6821717424',
  'manual-tracing.html': '6821717424',
};
for (const [page, appId] of Object.entries(BANNER_PAGES)) {
  const html = readFileSync(join(DIST, page), 'utf8');
  if (!html.includes(`name="apple-itunes-app"`) || !html.includes(`app-id=${appId}`)) problems.push(`${page}: smart banner is not app ${appId}`);
}
for (const page of ['index.html', 'tracer/index.html', 'golf-gps/index.html']) {
  const html = readFileSync(join(DIST, page), 'utf8');
  if (!html.includes('SoftwareApplication')) problems.push(`${page}: no SoftwareApplication schema`);
  if (!html.includes('"price":0')) problems.push(`${page}: SoftwareApplication has no free offer`);
}

function heroVideoProblems(page, html) {
  const video = html.match(/<figure\b[^>]*data-video-loop[^>]*>[\s\S]*?<video\b([^>]*)>\s*<source src="([^"]+)"/);
  if (video === null || video[2] !== HERO_VIDEO) return [`${page}: the hero does not play ${HERO_VIDEO} in a video loop`];
  const attributes = video[1].replace(/"[^"]*"/g, '""');
  const found = ['muted', 'loop', 'playsinline']
    .filter((attribute) => !new RegExp(`(?:^|\\s)${attribute}(?=[\\s=]|$)`).test(attributes))
    .map((attribute) => `${page}: the hero video is not ${attribute}`);
  const poster = video[1].match(/poster="(\/[^"]+)"/);
  if (poster === null || !resolveInternal(poster[1])) found.push(`${page}: the hero video has no poster`);
  const bytes = statSync(join(DIST, HERO_VIDEO)).size;
  if (bytes > HERO_VIDEO_MAX_BYTES) found.push(`${page}: the hero video is ${bytes} bytes, over ${HERO_VIDEO_MAX_BYTES}`);
  return found;
}

for (const page of SHOWCASE_PAGES) {
  const html = readFileSync(join(DIST, page), 'utf8');
  for (const media of RETIRED_LOOK_MEDIA) {
    if (html.includes(media)) problems.push(`${page}: shows the retired look ${media}`);
  }
}
problems.push(...heroVideoProblems(HERO_VIDEO_PAGE, readFileSync(join(DIST, HERO_VIDEO_PAGE), 'utf8')));

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`dist check passed: ${files.length - movedFiles.size} pages, ${movedFiles.size} moved`);
