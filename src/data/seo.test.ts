import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { PAGE_IMAGES } from './seo';
import type { SocialImage } from '../types/seo';

const images: readonly SocialImage[] = Object.values(PAGE_IMAGES);

describe('link preview images', () => {
  it.each(images)('$path is the file its tags describe', async (image) => {
    const { format, width, height } = await sharp(`public${image.path}`).metadata();
    expect({ type: `image/${format}`, width, height }).toEqual({ type: image.type, width: image.width, height: image.height });
  });
});
