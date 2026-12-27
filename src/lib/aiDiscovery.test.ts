import { describe, expect, it } from 'vitest';
import { llmsFullTxt, llmsTxt, pricingMarkdown, requireSiteOrigin, robotsTxt } from './aiDiscovery';
import { AI_CRAWLERS, HOW_TO_PAGES, PAGE_INTENTS, REFERENCE_PAGES } from '../data/aiDiscovery';
import { APP_PRICING, PRICES_CHECKED_ON, formatUsd } from '../data/pricing';

describe('robotsTxt', () => {
  it('allows every crawler, names each AI crawler and points to the sitemap and llms.txt', () => {
    const robots = robotsTxt();
    expect(robots).toMatch(/^User-agent: \*\nAllow: \/$/m);
    for (const crawler of AI_CRAWLERS) expect(robots).toContain(`User-agent: ${crawler.userAgent}\n`);
    expect(robots).not.toMatch(/Disallow/);
    expect(robots).toContain('Sitemap: https://sundaystroke.com/sitemap.xml');
    expect(robots).toContain('https://sundaystroke.com/llms.txt');
  });

  it('names each crawler once', () => {
    const agents = AI_CRAWLERS.map((crawler) => crawler.userAgent.toLowerCase());
    expect(new Set(agents).size).toBe(agents.length);
  });
});

describe('llmsTxt', () => {
  it('follows the llms.txt shape: a title, a quoted summary, then link sections', () => {
    const lines = llmsTxt().split('\n');
    expect(lines[0]).toBe('# SundayStroke');
    expect(lines[2]?.startsWith('> ')).toBe(true);
    expect(lines).toContain('## Apps');
    expect(lines).toContain('## Optional');
  });

  it('states every paid plan price of both apps', () => {
    const text = llmsTxt();
    for (const pricing of Object.values(APP_PRICING)) {
      for (const plan of pricing.plans) expect(text).toContain(formatUsd(plan.priceUsd));
    }
  });

  it('links each page once', () => {
    const paths = [...PAGE_INTENTS, ...HOW_TO_PAGES, ...REFERENCE_PAGES].map((page) => page.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('tags App Store links so installs from assistants are counted', () => {
    expect(llmsTxt()).toMatch(/apps\.apple\.com\/app\/apple-store\/id6821717424\?pt=\d+&ct=web-llms&mt=8/);
  });
});

describe('llmsFullTxt', () => {
  it('carries a price table per app, requirements and the pricing questions', () => {
    const text = llmsFullTxt();
    expect(text).toContain('| Premium Yearly | Sunday Stroke Premium | $39.99 | Every year | $0.77 | $3.33 | $39.99 | 7-day free trial | After the 7-day free trial |');
    expect(text).toContain(
      '| Golf GPS Pro Monthly | Golf GPS Pro Monthly | $4.99 | Every month | $1.15 | $4.99 | $59.88 | Not on the App Store listing | At purchase, or after any trial the app shows |',
    );
    expect(text).toContain('Requires: iPhone with iOS 26.0 or later');
    expect(text).toContain('### How much does SundayStroke Tracer cost?');
  });

  it('carries a feature-by-feature tier table per app', () => {
    const text = llmsFullTxt();
    expect(text).toContain('| Group | Feature | Free | Premium |');
    expect(text).toContain('| Line | Tail | Not included | Included |');
    expect(text).toContain('| Saving | Saves and shares | one a week, starting 7 days after you begin | unlimited |');
    expect(text).toContain('| Group | Feature | Free | Golf GPS Pro |');
    expect(text).toContain('| Scoring | No ads | Included | Included |');
  });

  it('asks each question once', () => {
    const questions = llmsFullTxt().split('\n').filter((line) => line.startsWith('### ') && line.endsWith('?'));
    expect(new Set(questions).size).toBe(questions.length);
  });
});

describe('pricingMarkdown', () => {
  it('states each plan in a sentence that stands on its own', () => {
    const text = pricingMarkdown();
    expect(text).toContain('- The yearly Premium plan in SundayStroke Tracer costs $39.99 a year, which works out to $3.33 a month. It starts with a 7-day free trial.');
    expect(text).toContain('- The weekly Premium plan in SundayStroke Tracer costs $4.99 a week, which works out to $21.62 a month. It has no free trial.');
    expect(text).toContain('- The monthly Golf GPS Pro plan in SundayStroke Golf GPS costs $4.99 a month. Any free trial is shown in the app before you buy.');
  });

  it('dates the prices, names the storefront and links the page it mirrors', () => {
    const text = pricingMarkdown();
    expect(text).toContain(`US App Store, checked on ${PRICES_CHECKED_ON}`);
    expect(text).toContain('Source page: https://sundaystroke.com/pricing/');
  });

  it('is linked from llms.txt', () => {
    expect(llmsTxt()).toContain('https://sundaystroke.com/pricing.md');
  });
});

describe('requireSiteOrigin', () => {
  it('fails the build without a site or with a different origin', () => {
    expect(() => requireSiteOrigin(undefined)).toThrow();
    expect(() => requireSiteOrigin(new URL('https://staging.example.com'))).toThrow();
    expect(() => requireSiteOrigin(new URL('https://sundaystroke.com'))).not.toThrow();
  });
});
