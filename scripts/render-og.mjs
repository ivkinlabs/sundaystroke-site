import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const WIDTH = 1200;
const HEIGHT = 630;

const CARDS = [
  ['home', 'SundayStroke', 'Yardage before the swing.\nThe flight after.'],
  ['tracer', 'Golf ball tracer', 'Draw the flight\non your iPhone video.'],
  ['disc', 'Disc golf', 'Trace a throw\non iPhone.'],
  ['gps', 'SundayStroke Golf GPS', 'Know the yardage\nbefore you swing.'],
  ['scorecard', 'Scorecard', 'Keep score\nand save the round.'],
  ['gps-handicap', 'Handicap tracker', 'Follow an estimated\nhandicap.'],
  ['learn', 'Learn', 'Trace a golf shot\nor a disc flight.'],
  ['learn-golf', 'Tutorial', 'Put a tracer\non a golf shot.'],
  ['learn-disc', 'Tutorial', 'How to trace\na disc golf throw.'],
  ['learn-fix', 'Tutorial', 'Fix a tracer line\nby hand.'],
  ['handicap', 'World Handicap System', 'How a golf handicap\nis calculated.'],
  ['calculator', 'Calculator', 'Estimate a handicap\nfrom your rounds.'],
  ['compare-tracer', 'Compare', 'Golf ball tracer\napps for iPhone.'],
  ['compare-gps', 'Compare', 'Free golf GPS\napps compared.'],
  ['pricing', 'Pricing', 'Tracer Premium\nand Golf GPS Pro.'],
  ['sunday', 'The Sunday post', 'A short weekly\ngolf read.'],
  ['sunday-2026-11-01', 'The Sunday post', 'Issue 1\n1 November 2026'],
  ['sunday-2026-11-22', 'The Sunday post', 'Issue 2\n22 November 2026'],
  ['sunday-2026-11-29', 'The Sunday post', 'Issue 3\n29 November 2026'],
  ['sunday-2026-12-06', 'The Sunday post', 'Issue 4\n6 December 2026'],
  ['support', 'Help', 'Support for\nSundayStroke Tracer.'],
  ['manual', 'Help', 'Trace a flight\nby hand.'],
  ['community', 'Community', 'Share a traced\nvideo.'],
  ['privacy', 'SundayStroke', 'Privacy policy.'],
  ['terms', 'SundayStroke', 'Terms of use.'],
];

function escapeXml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function cardSvg(kicker, title) {
  const rows = title.split('\n');
  const size = rows.length > 2 ? 56 : 68;
  const text = rows
    .map((row, index) => {
      const y = 250 + index * (size + 12);
      return `<text x="80" y="${y}" fill="#EAF6FF" font-family="Inter, Liberation Sans, sans-serif" font-size="${size}" font-weight="700">${escapeXml(row)}</text>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="#07090C"/>
  <circle cx="1040" cy="40" r="320" fill="#39E5FF" fill-opacity="0.14"/>
  <circle cx="160" cy="620" r="180" fill="#FF3EA5" fill-opacity="0.12"/>
  <rect x="80" y="78" width="84" height="8" fill="#39E5FF"/>
  <text x="80" y="148" fill="#39E5FF" font-family="Inter, Liberation Sans, sans-serif" font-size="26" font-weight="600" letter-spacing="2">${escapeXml(kicker.toUpperCase())}</text>
  ${text}
  <text x="80" y="560" fill="#8C9AAB" font-family="Inter, Liberation Sans, sans-serif" font-size="26">SundayStroke · iPhone</text>
</svg>`;
}

await mkdir('public/og', { recursive: true });

for (const [name, kicker, title] of CARDS) {
  const png = await sharp(Buffer.from(cardSvg(kicker, title))).png().toBuffer();
  const meta = await sharp(png).metadata();
  if (meta.width !== WIDTH || meta.height !== HEIGHT) {
    throw new Error(`${name} rendered at ${meta.width}x${meta.height}`);
  }
  await sharp(png).toFile(`public/og/${name}.png`);
}

await sharp('public/media/golf-gps/03-map-distance.jpg').resize({ width: 800 }).webp({ quality: 72 }).toFile('public/media/home/golf-gps-card.webp');
await sharp('public/media/home/tracer-card.jpg').resize({ width: 800 }).webp({ quality: 74 }).toFile('public/media/home/tracer-card.webp');
await sharp('public/media/home/golf-gps-flight.jpg').resize({ width: 900 }).webp({ quality: 74 }).toFile('public/media/home/golf-gps-flight.webp');
await sharp('public/media/home/tracer-drive.jpg').resize({ width: 900 }).webp({ quality: 74 }).toFile('public/media/home/tracer-drive.webp');

console.log(`wrote ${CARDS.length} Open Graph images at ${WIDTH}x${HEIGHT}`);
