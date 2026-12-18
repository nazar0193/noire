import * as THREE from 'three';
import type { Product } from '../data/products';

/**
 * The Cairn carries no paper label: the name is printed straight onto the
 * glass, in champagne foil on dark juices and in ink on pale ones. This draws
 * the print (white on transparent; the material tints it) for a product+size.
 */

export const FOIL_W = 1024;
export const FOIL_H = 640;
export const FOIL_ASPECT = FOIL_W / FOIL_H;

const cache = new Map<string, THREE.CanvasTexture>();

let fontsReady: Promise<unknown> | null = null;
function waitForFonts() {
  fontsReady ??= Promise.all([
    document.fonts.load('300 120px "Cormorant Garamond"'),
    document.fonts.load('italic 300 120px "Cormorant Garamond"'),
    document.fonts.load('500 40px "Inter Tight Variable"'),
  ]).catch(() => undefined);
  return fontsReady;
}

function spaced(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, tracking: number) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);
  let x = cx - total / 2;
  chars.forEach((c, i) => {
    ctx.fillText(c, x + widths[i] / 2, y);
    x += widths[i] + tracking;
  });
}

function draw(ctx: CanvasRenderingContext2D, p: Product, ml: number) {
  const W = FOIL_W;
  const H = FOIL_H;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const serif = '"Cormorant Garamond", "Times New Roman", serif';
  const sans = '"Inter Tight Variable", "Inter Tight", Arial, sans-serif';

  // House line
  ctx.font = `500 30px ${sans}`;
  spaced(ctx, 'NOIRÉ', W / 2, 92, 22);
  ctx.globalAlpha = 0.85;
  ctx.font = `500 15px ${sans}`;
  spaced(ctx, 'MAISON DE PARFUM', W / 2, 128, 9);
  ctx.globalAlpha = 1;

  // Number, large italic: the signature of the print
  ctx.font = `italic 300 196px ${serif}`;
  ctx.fillText(`Nº${p.number}`, W / 2, 344);

  // Name, spaced capitals, fitted to the width
  let size = 46;
  ctx.font = `400 ${size}px ${serif}`;
  const name = p.name.toUpperCase();
  const tr = 9;
  while (size > 26 && ctx.measureText(name).width + tr * name.length > W * 0.78) {
    size -= 2;
    ctx.font = `400 ${size}px ${serif}`;
  }
  spaced(ctx, name, W / 2, 438, tr);

  // Hairline, then concentration and volume
  ctx.globalAlpha = 0.7;
  ctx.fillRect(W / 2 - 34, 478, 68, 2);
  ctx.font = `500 17px ${sans}`;
  spaced(ctx, `${p.concentration.toUpperCase()}  ·  ${ml} ML`, W / 2, 530, 6);
  ctx.globalAlpha = 1;
}

export function foilTexture(p: Product, ml: number) {
  const key = `${p.id}-${ml}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = FOIL_W;
  canvas.height = FOIL_H;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, p, ml);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  cache.set(key, tex);
  // Redraw once the web fonts are in, so the print never sets in a fallback face.
  waitForFonts().then(() => {
    draw(ctx, p, ml);
    tex.needsUpdate = true;
  });
  return tex;
}
