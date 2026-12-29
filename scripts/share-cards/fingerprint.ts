import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CARD_HEIGHT, CARD_WIDTH } from '../../src/data/cardSize.ts';
import { cardHtml } from './cardHtml.ts';
import type { JpegOptions } from 'sharp';
import type { CardFingerprint, ShareCard } from './types.ts';

export const JPEG: JpegOptions = { quality: 86, mozjpeg: true };

const LOCAL_FILE: RegExp = /file:\/\/[^)"]+/g;

export function cardImagePath(card: ShareCard): string {
  return `public/og/${card.file}.jpg`;
}

export function cardFingerprint(card: ShareCard): CardFingerprint {
  const html = cardHtml(card);
  const source = createHash('sha256').update(JSON.stringify([CARD_WIDTH, CARD_HEIGHT, JPEG])).update(html.replaceAll(pathToFileURL(process.cwd()).href, ''));
  for (const [url] of html.matchAll(LOCAL_FILE)) source.update(readFileSync(fileURLToPath(url)));
  return {
    source: source.digest('hex'),
    image: createHash('sha256').update(readFileSync(cardImagePath(card))).digest('hex'),
  };
}
