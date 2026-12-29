import type { Page } from 'playwright-core';

const SLICE_HEIGHT = 2200;

export async function takeSlices(page: Page, width: number): Promise<readonly Buffer[]> {
  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const slices: Buffer[] = [];
  for (let y = 0; y < pageHeight; y += SLICE_HEIGHT) {
    const height = Math.min(SLICE_HEIGHT, pageHeight - y);
    slices.push(await page.screenshot({ fullPage: true, animations: 'disabled', clip: { x: 0, y, width, height } }));
  }
  return slices;
}
