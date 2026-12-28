import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { CARD_HEIGHT, CARD_WIDTH } from '../src/data/cardSize.ts';
import { cardHtml } from './share-cards/cardHtml.ts';
import { SHARE_CARDS } from './share-cards/cards.ts';
import { JPEG, cardFingerprint, cardImagePath } from './share-cards/fingerprint.ts';

const CHROME_TIMEOUT_MS = 40_000;

const chrome: string | undefined = process.env['CHROME_PATH'];
if (chrome === undefined || chrome === '') throw new Error('Set CHROME_PATH to a Chrome or Chromium binary');

const workDir: string = mkdtempSync(join(tmpdir(), 'share-cards-'));
try {
  const frames: readonly string[] = SHARE_CARDS.map((card) => {
    writeFileSync(join(workDir, `${card.file}.html`), cardHtml(card));
    return `<iframe src="${card.file}.html" width="${CARD_WIDTH}" height="${CARD_HEIGHT}"></iframe>`;
  });
  const page: string = join(workDir, 'all-cards.html');
  const sheet: string = join(workDir, 'all-cards.png');
  const sheetHeight: number = CARD_HEIGHT * SHARE_CARDS.length;
  writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>body{margin:0}iframe{display:block;border:0}</style>${frames.join('')}`);
  const run = spawnSync(
    chrome,
    ['--headless=new', `--user-data-dir=${join(workDir, 'profile')}`, '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${CARD_WIDTH},${sheetHeight}`, `--screenshot=${sheet}`, pathToFileURL(page).href],
    { encoding: 'utf8', timeout: CHROME_TIMEOUT_MS, killSignal: 'SIGKILL' },
  );
  // Chrome can hang or crash on exit after it has written the image, so the image decides, not the exit code.
  if (!existsSync(sheet)) throw new Error(`Chrome wrote no image\n${run.error?.message ?? run.stderr}`);
  const { width, height } = await sharp(sheet).metadata();
  if (width !== CARD_WIDTH || height !== sheetHeight) throw new Error(`The cards rendered at ${width}x${height}, not ${CARD_WIDTH}x${sheetHeight}`);
  await Promise.all(
    SHARE_CARDS.map((card, index) =>
      sharp(sheet).extract({ left: 0, top: index * CARD_HEIGHT, width: CARD_WIDTH, height: CARD_HEIGHT }).jpeg(JPEG).toFile(cardImagePath(card)),
    ),
  );
  const fingerprints = Object.fromEntries(SHARE_CARDS.map((card) => [card.file, cardFingerprint(card)]));
  writeFileSync('scripts/share-cards/rendered.json', `${JSON.stringify(fingerprints, null, 2)}\n`);
  console.log(`wrote ${SHARE_CARDS.length} share cards at ${CARD_WIDTH}x${CARD_HEIGHT}`);
} finally {
  rmSync(workDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
