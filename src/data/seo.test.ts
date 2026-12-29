import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { SHARE_CARDS } from '../../scripts/share-cards/cards';
import { FROZEN_PAGES } from '../../sunday/frozenIssues';
import { textCardPng } from '../lib/textCard';
import { PAGE_IMAGES, pageImage } from './seo';
import { CARD_HEIGHT, CARD_WIDTH } from './cardSize';
import { TEXT_CARDS, sundayCard, textCardPath } from './textCards';
import type { SocialImage } from '../types/seo';
import type { TextCard } from '../types/textCard';

const images: readonly SocialImage[] = Object.values(PAGE_IMAGES);
const cards: readonly TextCard[] = [...TEXT_CARDS, ...FROZEN_PAGES.map((issue) => sundayCard(issue.slug))];

describe('link preview images', () => {
  it('gives every page its own card, and lists every card that is made', () => {
    const made = [...SHARE_CARDS.map((card) => `/og/${card.file}.jpg`), ...TEXT_CARDS.map(textCardPath)];
    const pages = Object.entries(PAGE_IMAGES).filter(([path]) => path !== '/404');
    expect(pages.map(([, image]) => image.path).sort()).toEqual(made.sort());
  });

  it.each(images.filter((image) => image.type === 'image/jpeg'))('$path is the file its tags describe', async (image) => {
    const { format, width, height } = await sharp(`public${image.path}`).metadata();
    expect({ type: `image/${format}`, width, height }).toEqual({ type: image.type, width: image.width, height: image.height });
  });

  it.each(cards)('draws $file at the size its tags declare', async (card) => {
    const { format, width, height } = await sharp(await textCardPng(card)).metadata();
    expect({ format, width, height }).toEqual({ format: 'png', width: CARD_WIDTH, height: CARD_HEIGHT });
  });

  it('gives a Sunday issue the card drawn from that issue', () => {
    for (const issue of FROZEN_PAGES) expect(pageImage(`/sunday/${issue.slug}/`).path).toBe(textCardPath(sundayCard(issue.slug)));
  });

  it('finds the card with or without the trailing slash', () => {
    expect(pageImage('/tracer')).toEqual(pageImage('/tracer/'));
    expect(pageImage('/sunday/2026-11-01')).toEqual(pageImage('/sunday/2026-11-01/'));
  });

  it('refuses a page nobody chose a card for', () => {
    expect(() => pageImage('/new-page/')).toThrow('/new-page/ has no link preview card');
  });
});
