import sharp from 'sharp';

for (const name of ['golf-gps-flight', 'tracer-drive']) {
  await sharp(`public/media/home/${name}.jpg`).resize({ width: 900 }).webp({ quality: 74 }).toFile(`public/media/home/${name}.webp`);
}
