import { APPS, appStoreUrl, APP_STORE_PROVIDER_TOKEN, googlePlayUrl } from '../data/campaigns';
import { BRAND_NAME, PUBLISHER, SITE_URL, SUPPORT_EMAIL, CONTENT_BYLINE } from '../data/site';
import { APP_ENTITIES, CRUMB_LABELS } from '../data/seo';
import { APP_PRICING, PRICE_CURRENCY, PRICE_STOREFRONT, pricingPath, trialText } from '../data/pricing';
import type { AppKey, StoreTarget } from '../types/apps';
import type { FaqItem } from '../types/tutorial';
import type { Crumb, JsonLdObject, PageFacts, SocialImage } from '../types/seo';
import type { PricePlan } from '../types/pricing';

const ORGANIZATION_ID: string = `${SITE_URL}/#organization`;
const WEBSITE_ID: string = `${SITE_URL}/#website`;
const TITLE_SEPARATOR: RegExp = / [·|] /;

const APP_TARGETS: Readonly<Record<AppKey, StoreTarget>> = {
  tracer: { app: 'tracer', campaign: 'web-tracer-home' },
  golfGps: { app: 'golfGps', campaign: 'web-gps-home' },
};

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).href;
}

function appId(app: AppKey): string {
  return `${absoluteUrl(APP_ENTITIES[app].pagePath)}#app`;
}

function imageObject(image: SocialImage): JsonLdObject {
  return { '@type': 'ImageObject', url: absoluteUrl(image.path), width: image.width, height: image.height, caption: image.alt };
}

function organization(): JsonLdObject {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: BRAND_NAME,
    legalName: PUBLISHER,
    url: absoluteUrl('/'),
    email: SUPPORT_EMAIL,
    logo: { '@type': 'ImageObject', url: absoluteUrl('/favicon-512.png'), width: 512, height: 512 },
  };
}

function website(): JsonLdObject {
  return { '@type': 'WebSite', '@id': WEBSITE_ID, name: BRAND_NAME, url: absoluteUrl('/'), publisher: { '@id': ORGANIZATION_ID } };
}

export function softwareApplication(app: AppKey, withPlans: boolean): JsonLdObject {
  const entity = APP_ENTITIES[app];
  const installUrl = appStoreUrl(APP_TARGETS[app], APP_STORE_PROVIDER_TOKEN);
  const playUrl = googlePlayUrl(APP_TARGETS[app]);
  const android = APPS[app].googlePlay;
  return {
    '@type': 'SoftwareApplication',
    '@id': appId(app),
    name: entity.name,
    description: entity.description,
    operatingSystem: android === null ? 'iOS' : 'iOS, Android',
    applicationCategory: entity.category,
    url: absoluteUrl(entity.pagePath),
    installUrl,
    downloadUrl: playUrl === null ? installUrl : [installUrl, playUrl],
    offers: appOffers(app, withPlans),
    softwareRequirements: android === null ? entity.requirements.minimumIos : `${entity.requirements.minimumIos} or ${android.minimumAndroid}`,
    fileSize: entity.requirements.downloadSize,
    image: imageObject(entity.image),
    publisher: { '@id': ORGANIZATION_ID },
  };
}

function freeOffer(): JsonLdObject {
  return { '@type': 'Offer', name: 'Free download', price: 0, priceCurrency: PRICE_CURRENCY };
}

function planOffer(app: AppKey, plan: PricePlan): JsonLdObject {
  const pricing = APP_PRICING[app];
  const trial: JsonLdObject = plan.trial.kind === 'days' ? { description: `Starts with a ${trialText(plan.trial).toLowerCase()}` } : {};
  return {
    ...trial,
    '@type': 'Offer',
    name: `${pricing.paidTierName} ${plan.label}`,
    price: plan.priceUsd,
    priceCurrency: PRICE_CURRENCY,
    eligibleRegion: { '@type': 'Country', name: PRICE_STOREFRONT },
    url: absoluteUrl(pricingPath(app)),
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: plan.priceUsd,
      priceCurrency: PRICE_CURRENCY,
      billingDuration: plan.period,
    },
  };
}

function appOffers(app: AppKey, withPlans: boolean): readonly JsonLdObject[] {
  if (!withPlans) return [freeOffer()];
  return [freeOffer(), ...APP_PRICING[app].plans.map((plan) => planOffer(app, plan))];
}

function shortTitle(title: string): string {
  return title.split(TITLE_SEPARATOR)[0] ?? title;
}

export function pageName(page: PageFacts): string {
  const label = CRUMB_LABELS[page.path];
  if (label !== undefined) return label;
  if (page.seo.kind === 'article') return page.seo.headline;
  return shortTitle(page.title);
}

export function parentCrumbs(path: string): readonly Crumb[] {
  const segments = path.split('/').filter((segment) => segment !== '');
  const parents = segments
    .slice(0, -1)
    .map((_, index) => `/${segments.slice(0, index + 1).join('/')}/`)
    .flatMap((parentPath): Crumb[] => {
      const label = CRUMB_LABELS[parentPath];
      return label === undefined ? [] : [{ name: label, path: parentPath }];
    });
  return [{ name: 'Home', path: '/' }, ...parents];
}

export function breadcrumbTrail(page: PageFacts): readonly Crumb[] {
  return [...parentCrumbs(page.path), { name: pageName(page), path: page.path }];
}

function breadcrumbList(page: PageFacts, url: string): JsonLdObject {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: breadcrumbTrail(page).map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

function appsOnPage(page: PageFacts): readonly AppKey[] {
  switch (page.seo.kind) {
    case 'home':
    case 'pricing':
      return ['tracer', 'golfGps'];
    case 'app':
      return [page.seo.app];
    case 'page':
    case 'collection':
    case 'notFound':
    case 'article':
      return [];
    default: {
      const exhaustive: never = page.seo;
      throw new Error(`Unhandled page kind: ${JSON.stringify(exhaustive)}`);
    }
  }
}

function webPage(page: PageFacts, url: string, apps: readonly AppKey[]): JsonLdObject {
  const isHome = page.seo.kind === 'home';
  const isCollection = isHome || page.seo.kind === 'collection';
  const base: JsonLdObject = {
    '@type': isCollection ? 'CollectionPage' : 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    primaryImageOfPage: imageObject(page.image),
  };
  const about: JsonLdObject = apps.length > 0 ? { about: apps.map((app) => ({ '@id': appId(app) })) } : {};
  const breadcrumb: JsonLdObject = isHome ? {} : { breadcrumb: { '@id': `${url}#breadcrumb` } };
  return { ...base, ...about, ...breadcrumb };
}

function faqPage(faqs: readonly FaqItem[], url: string): JsonLdObject {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}

function article(page: PageFacts, url: string, headline: string, published: string, modified: string): JsonLdObject {
  return {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline,
    description: page.description,
    datePublished: published,
    dateModified: modified,
    inLanguage: 'en',
    image: imageObject(page.image),
    author: { '@type': 'Organization', name: CONTENT_BYLINE, url: absoluteUrl('/') },
    publisher: { '@id': ORGANIZATION_ID },
    mainEntityOfPage: { '@id': `${url}#webpage` },
  };
}

export function structuredData(page: PageFacts, url: string): JsonLdObject {
  const apps = appsOnPage(page);
  const nodes: JsonLdObject[] = [organization(), website(), webPage(page, url, apps), ...apps.map((app) => softwareApplication(app, page.seo.kind === 'pricing'))];
  if (page.seo.kind !== 'home') nodes.push(breadcrumbList(page, url));
  if (page.seo.kind === 'article') nodes.push(article(page, url, page.seo.headline, page.seo.published, page.seo.modified));
  if (page.faqs.length > 0) nodes.push(faqPage(page.faqs, url));
  return { '@context': 'https://schema.org', '@graph': nodes };
}

export function serializeJsonLd(data: JsonLdObject): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
