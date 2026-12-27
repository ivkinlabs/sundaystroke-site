import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { cardHtml } from './share-cards/cardHtml.ts';
import { SHARE_CARDS } from './share-cards/cards.ts';

const WIDTH = 1200;
const HEIGHT = 630;

const chrome: string | undefined = process.env['CHROME_PATH'];
if (chrome === undefined || chrome === '') throw new Error('Set CHROME_PATH to a Chrome or Chromium binary');

const workDir: string = mkdtempSync(join(tmpdir(), 'share-cards-'));
try {
  for (const card of SHARE_CARDS) {
    const page: string = join(workDir, `${card.file}.html`);
    const shot: string = join(workDir, `${card.file}.png`);
    writeFileSync(page, cardHtml(card));
    execFileSync(
      chrome,
      ['--headless=new', `--user-data-dir=${join(workDir, 'profile')}`, '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${WIDTH},${HEIGHT}`, `--screenshot=${shot}`, pathToFileURL(page).href],
      { stdio: 'pipe', timeout: 60_000 },
    );
    const { width, height } = await sharp(shot).metadata();
    if (width !== WIDTH || height !== HEIGHT) throw new Error(`${card.file} rendered at ${width}x${height}`);
    await sharp(shot).jpeg({ quality: 86, mozjpeg: true }).toFile(`public/og/${card.file}.jpg`);
  }
  console.log(`wrote ${SHARE_CARDS.length} share cards at ${WIDTH}x${HEIGHT}`);
} finally {
  rmSync(workDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
