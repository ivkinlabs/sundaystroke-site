import { readFileSync } from 'node:fs';
import opentype from 'opentype.js';
import sharp from 'sharp';
import { APP_ICONS } from '../data/appBrand';
import { CARD_HEIGHT, CARD_WIDTH } from '../data/cardSize';
import type { Font } from 'opentype.js';
import type { TextCard } from '../types/textCard';

const MARGIN = 80;
const TITLE_SIZE = 88;
const TITLE_LEADING = 92;
const TITLE_TOP = 210;
const ICON_SIZE = 58;
const ICON_TOP = 492;
const FONT_FILE = 'src/assets/fonts/funnel-display-600.ttf';

const fontBytes: Uint8Array<ArrayBuffer> = new Uint8Array(readFileSync(FONT_FILE));
const font: Font = opentype.parse(fontBytes.buffer);

function line(text: string, x: number, y: number, size: number, fill: string, letterSpacing: number): string {
  const missing = [...text].filter((letter) => font.charToGlyphIndex(letter) === 0);
  if (missing.length > 0) throw new Error(`"${text}": the card font has no ${missing.join(' ')}`);
  if (x + font.getAdvanceWidth(text, size, { letterSpacing }) > CARD_WIDTH - MARGIN) throw new Error(`"${text}" does not fit on a ${CARD_WIDTH}px card`);
  return `<path fill="${fill}" d="${font.getPath(text, x, y, size, { letterSpacing }).toPathData(2)}"/>`;
}

async function icon(path: string, x: number): Promise<string> {
  const png = await sharp(`public${path}`).resize(ICON_SIZE * 2).png().toBuffer();
  const box = `x="${x}" y="${ICON_TOP}" width="${ICON_SIZE}" height="${ICON_SIZE}"`;
  return `<clipPath id="icon${x}"><rect ${box} rx="13"/></clipPath>
  <image ${box} clip-path="url(#icon${x})" href="data:image/png;base64,${png.toString('base64')}"/>
  <rect ${box} rx="13" fill="none" stroke="#ffffff" stroke-opacity="0.19"/>`;
}

async function textCardSvg(card: TextCard): Promise<string> {
  const title = card.title.map((row, index) => line(row, MARGIN, TITLE_TOP + index * TITLE_LEADING, TITLE_SIZE, '#f3f5f8', -0.035)).join('');
  const detailTop = TITLE_TOP + (card.title.length - 1) * TITLE_LEADING + 68;
  return `<svg width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="#060709"/>
  ${title}
  ${line(card.detail, MARGIN, detailTop, 34, '#a3abb8', 0)}
  ${await icon(APP_ICONS.tracer, MARGIN)}
  ${line('Tracer', 150, 531, 28, '#f3f5f8', 0)}
  ${await icon(APP_ICONS.golfGps, 270)}
  ${line('Golf GPS', 340, 531, 28, '#f3f5f8', 0)}
</svg>`;
}

export async function textCardPng(card: TextCard): Promise<Uint8Array<ArrayBuffer>> {
  return new Uint8Array(await sharp(Buffer.from(await textCardSvg(card))).png().toBuffer());
}
