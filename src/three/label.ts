import * as THREE from 'three';
import type { Product } from '../data/products';

/**
 * Draws the NOIRÉ label for a product onto a canvas and returns it as a texture.
 * Drawn at 2× the visible density so the serif hairlines survive close-ups.
 */

const W = 1024;
const H = 1400;

const cache = new Map<string, THREE.CanvasTexture>();

let fontsReady: Promise<unknown> | null = null;
function waitForFonts() {
  if (!fontsReady) {
    fontsReady = Promise.all([
      document.fonts.load('300 120px "Cormorant Garamond"'),
      document.fonts.load('italic 400 120px "Cormorant Garamond"'),
      document.fonts.load('500 40px "Inter Tight Variable"'),
    ]).catch(() => undefined);
  }
  return fontsReady;
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, tracking: number) {
  // Canvas letterSpacing is not universal yet; lay out glyphs manually, centred.
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);
  let cx = x - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => {
    ctx.fillText(c, cx, y);
    cx += widths[i] + tracking;
  });
}

function draw(ctx: CanvasRenderingContext2D, p: Product, ml: number) {
  const ink = p.look.label === 'ink';
  const paper = ink ? '#1a1816' : '#efe8dc';
  const text = ink ? '#e6d6b4' : '#1b1917';
  const soft = ink ? 'rgba(230,214,180,0.55)' : 'rgba(27,25,23,0.55)';

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);

  // Paper fibre: faint noise for a letterpress feel
  const img = ctx.getImageData(0, 0, W, H);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * (ink ? 10 : 9);
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);

  // Foil frame
  const foil = ctx.createLinearGradient(0, 0, W, H);
  foil.addColorStop(0, '#8f7c5c');
  foil.addColorStop(0.4, '#e6d6b4');
  foil.addColorStop(0.6, '#b59f78');
  foil.addColorStop(1, '#9c8866');
  ctx.strokeStyle = ink ? foil : 'rgba(27,25,23,0.75)';
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, W - 88, H - 88);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(60, 60, W - 120, H - 120);

  ctx.textBaseline = 'alphabetic';

  // House mark
  ctx.fillStyle = ink ? foil : text;
  ctx.font = '400 92px "Cormorant Garamond", serif';
  spaced(ctx, 'NOIRÉ', W / 2, 230, 34);

  ctx.fillStyle = soft;
  ctx.font = '500 24px "Inter Tight Variable", sans-serif';
  spaced(ctx, 'MAISON DE PARFUM', W / 2, 290, 10);

  // Rule
  ctx.fillStyle = ink ? foil : text;
  ctx.fillRect(W / 2 - 70, 360, 140, 2);

  // Number
  ctx.fillStyle = text;
  ctx.font = 'italic 300 300px "Cormorant Garamond", serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Nº${p.number}`, W / 2, 680);

  // Name — shrink to fit long names
  const name = p.name.toUpperCase();
  let size = 92;
  ctx.font = `400 ${size}px "Cormorant Garamond", serif`;
  const fitWidth = W - 220;
  const tracked = (s: number) => {
    ctx.font = `400 ${s}px "Cormorant Garamond", serif`;
    return [...name].reduce((a, c) => a + ctx.measureText(c).width, 0) + s * 0.18 * (name.length - 1);
  };
  while (tracked(size) > fitWidth && size > 40) size -= 4;
  ctx.font = `400 ${size}px "Cormorant Garamond", serif`;
  spaced(ctx, name, W / 2, 860, size * 0.18);

  ctx.fillStyle = soft;
  ctx.font = '500 26px "Inter Tight Variable", sans-serif';
  spaced(ctx, p.family.toUpperCase(), W / 2, 950, 12);

  // Footer
  ctx.fillStyle = ink ? foil : text;
  ctx.fillRect(W / 2 - 24, 1080, 48, 1.5);
  ctx.fillStyle = soft;
  ctx.font = '500 24px "Inter Tight Variable", sans-serif';
  spaced(ctx, p.concentration.toUpperCase(), W / 2, 1170, 9);
  spaced(ctx, `${ml} ML  ·  ${(ml / 29.57).toFixed(1)} FL.OZ`, W / 2, 1220, 9);
}

export function labelTexture(p: Product, ml = 100): THREE.CanvasTexture {
  const key = `${p.id}-${ml}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  draw(ctx, p, ml);
  waitForFonts().then(() => {
    draw(ctx, p, ml);
    tex.needsUpdate = true;
  });
  cache.set(key, tex);
  return tex;
}

export const LABEL_ASPECT = W / H;
