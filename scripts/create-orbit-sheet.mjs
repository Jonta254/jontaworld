/** Generate a compact contact sheet from the already verified real captures. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const sources = JSON.parse(readFileSync('content/orbit-screenshots.json', 'utf8'));
const columns = 5, rows = 2;
if (sources.length !== columns * rows) throw new Error('Orbit sheet must contain 10 screenshots');
async function createSheet(width, height, output, quality) {
  const tiles = await Promise.all(sources.map(async (source, index) => ({
    input: await sharp(join('public', source.slice(1))).resize(width, height, { fit: 'cover', position: 'north' }).toBuffer(),
    left: (index % columns) * width,
    top: Math.floor(index / columns) * height,
})));
const result = await sharp({ create: { width: columns * width, height: rows * height, channels: 3, background: '#191c17' } })
  .composite(tiles).webp({ quality }).toFile(output);
console.log(`Generated ${output}: ${result.width}x${result.height} (${result.size} bytes). Originals preserved.`);
}
await createSheet(320, 200, 'public/showcase/orbit-sheet.webp', 78);
await createSheet(200, 125, 'public/showcase/orbit-sheet-mobile.webp', 75);
