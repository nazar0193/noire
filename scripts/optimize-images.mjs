/**
 * Encodes editorial photographs into responsive WebP sizes.
 * Usage: node scripts/optimize-images.mjs <source-dir>
 * Colour is preserved: no tone changes, sRGB with embedded profile kept.
 */
import sharp from 'sharp';
import { readdirSync, mkdirSync, statSync } from 'node:fs';
import { join, parse, resolve } from 'node:path';

const src = resolve(process.argv[2] ?? 'assets/raw');
const out = resolve('public/editorial');
mkdirSync(out, { recursive: true });

const WIDTHS = { campaign: [960, 1600, 2400] };
const DEFAULT = [720, 1200, 1800];

for (const file of readdirSync(src).filter((f) => /\.(jpe?g|png)$/i.test(f))) {
  const name = parse(file).name;
  for (const w of WIDTHS[name] ?? DEFAULT) {
    const dest = join(out, `${name}-${w}.webp`);
    await sharp(join(src, file))
      .rotate()
      .resize({ width: w, withoutEnlargement: true })
      .withMetadata({ icc: 'srgb' })
      .webp({ quality: w > 1600 ? 78 : 82, smartSubsample: true, effort: 6 })
      .toFile(dest);
    console.log(`${dest.split(/[\\/]/).pop()}  ${(statSync(dest).size / 1024).toFixed(0)} KB`);
  }
}
