import { readFileSync } from 'node:fs';
import { setTimeout } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import type { Browser } from 'playwright-core';
import { chromePath } from './chromePath.ts';
import { measurePage } from './layout/measurePage.ts';
import { saveShots } from './layout/saveShots.ts';
import { startPreview } from './layout/startPreview.ts';
import { takeSlices } from './layout/takeSlices.ts';
import type { LayoutOptions, PageJob, PageResult, SiteUnderCheck, Viewport } from './layout/types.ts';

const VIEWPORTS: readonly Viewport[] = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'desktop', width: 1280, height: 900 },
];
const WORKERS = 4;
const PAGE_TIMEOUT_MS = 20_000;

function readOptions(): LayoutOptions {
  const { values, positionals } = parseArgs({
    options: { site: { type: 'string' }, shots: { type: 'string' } },
    allowPositionals: true,
  });
  return { site: values.site ?? null, shotsDir: values.shots ?? null, paths: positionals };
}

function liveSite(url: string): SiteUnderCheck {
  return { url, stop: async () => undefined };
}

function sitemapPaths(): readonly string[] {
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc).pathname);
  if (paths.length === 0) throw new Error('dist/sitemap.xml lists no pages');
  return paths;
}

async function withinTimeout<Value>(work: Promise<Value>): Promise<Value> {
  const timer = new AbortController();
  const expired = setTimeout(PAGE_TIMEOUT_MS, undefined, { signal: timer.signal }).then(() => {
    throw new Error(`images or fonts did not finish loading in ${PAGE_TIMEOUT_MS} ms`);
  });
  expired.catch(() => undefined);
  try {
    return await Promise.race([work, expired]);
  } finally {
    timer.abort();
  }
}

async function checkPage(browser: Browser, site: string, job: PageJob, takeShot: boolean): Promise<PageResult> {
  const { width, height } = job.viewport;
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  try {
    await context.route((url) => url.origin !== new URL(site).origin, (route) => route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(PAGE_TIMEOUT_MS);
    const response = await page.goto(new URL(job.path, site).href);
    if (response === null || !response.ok()) return { ...job, problems: [`answered ${response?.status() ?? 'nothing'}`], slices: [] };
    const measure = await withinTimeout(page.evaluate(measurePage));
    const problems = [
      ...(measure.overflow > 0 ? [`scrolls ${measure.overflow}px sideways`] : []),
      ...measure.brokenImages.map((source) => `broken image ${source}`),
      ...measure.clippedText.map((text) => `text cut off or wider than its box ${text}`),
    ];
    return { ...job, problems, slices: takeShot ? await takeSlices(page, width) : [] };
  } catch (error) {
    return { ...job, problems: [`could not be checked: ${String(error).split('\n')[0]}`], slices: [] };
  } finally {
    await context.close();
  }
}

async function checkAll(browser: Browser, site: string, jobs: readonly PageJob[], takeShots: boolean): Promise<readonly PageResult[]> {
  const results: PageResult[] = [];
  const queue = jobs.entries();
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      for (const [index, job] of queue) results[index] = await checkPage(browser, site, job, takeShots);
    }),
  );
  return results;
}

const options = readOptions();
const paths = options.paths.length > 0 ? options.paths : sitemapPaths();
const jobs = VIEWPORTS.flatMap((viewport) => paths.map((path) => ({ path, viewport })));
const executablePath = chromePath();
const site = options.site === null ? await startPreview() : liveSite(options.site);
const browser = await chromium.launch({ executablePath });
try {
  const results = await checkAll(browser, site.url, jobs, options.shotsDir !== null);
  if (options.shotsDir !== null) await saveShots(results, options.shotsDir);
  const problems = results.flatMap(({ path, viewport, problems: found }) => found.map((problem) => `${viewport.name} ${path}: ${problem}`));
  if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`layout check passed: ${paths.length} pages at ${VIEWPORTS.map(({ width }) => width).join(' and ')}px`);
  }
} finally {
  await browser.close();
  await site.stop();
}
