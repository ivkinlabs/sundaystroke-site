import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import type { PageResult } from './types.ts';

const SHEET_SCALE = 0.5;
const GAP = 12;

async function writeSheet(slices: readonly Buffer[], viewportWidth: number, file: string): Promise<void> {
  const width = Math.round(viewportWidth * SHEET_SCALE);
  const columns = await Promise.all(slices.map((slice) => sharp(slice).resize({ width }).png().toBuffer({ resolveWithObject: true })));
  await sharp({
    create: {
      width: columns.length * (width + GAP) - GAP,
      height: Math.max(...columns.map(({ info }) => info.height)),
      channels: 3,
      background: '#888888',
    },
  })
    .composite(columns.map(({ data }, column) => ({ input: data, left: column * (width + GAP), top: 0 })))
    .jpeg({ quality: 70 })
    .toFile(file);
}

export async function saveShots(results: readonly PageResult[], directory: string): Promise<void> {
  mkdirSync(directory, { recursive: true });
  for (const { path, viewport, slices } of results) {
    if (slices.length === 0) continue;
    const name = `${viewport.name}-${path.split('/').filter(Boolean).join('-') || 'home'}`;
    slices.forEach((slice, index) => writeFileSync(join(directory, `${name}-${index + 1}.png`), slice));
    await writeSheet(slices, viewport.width, join(directory, `sheet-${name}.jpg`));
  }
}
