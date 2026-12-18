import type { BottleQuality } from './Bottle';

/** A coarse device tier chosen once, so every canvas makes the same trade-offs. */
export function deviceQuality(): BottleQuality {
  if (typeof window === 'undefined') return 'medium';
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const small = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (small || (coarse && cores <= 6)) return 'low';
  if (cores <= 4) return 'medium';
  return 'high';
}

export function dprRange(q: BottleQuality): [number, number] {
  return q === 'high' ? [1, 1.75] : q === 'medium' ? [1, 1.5] : [1, 1.25];
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
