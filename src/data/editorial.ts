/**
 * Editorial photography (Unsplash licence) for campaign / atmosphere sections.
 * Files live in public/editorial, encoded by scripts/optimize-images.mjs.
 * EditorialImage falls back to a procedural composition if `src` is absent.
 */
export type EditorialSlot = {
  id: 'campaign' | 'philosophy' | 'atelier' | 'newsletter' | 'discovery';
  src?: string;
  srcSet?: string;
  sizes?: string;
  /** CSS object-position, to keep the subject in frame on any crop. */
  position?: string;
  alt: string;
  credit?: { name: string; source: 'Unsplash' | 'Pexels'; url: string };
  mood: 'smoke' | 'silk' | 'botanical' | 'stone' | 'dusk';
};

const set = (id: string, widths: number[]) => ({
  src: `/editorial/${id}-${widths[1]}.webp`,
  srcSet: widths.map((w) => `/editorial/${id}-${w}.webp ${w}w`).join(', '),
});

export const EDITORIAL: Record<EditorialSlot['id'], EditorialSlot> = {
  campaign: {
    id: 'campaign',
    ...set('campaign', [960, 1600, 2400]),
    sizes: '100vw',
    position: '50% 24%',
    alt: 'A ribbon of incense smoke rising from a single cone on dark weathered wood',
    credit: { name: 'Petr Sidorov', source: 'Unsplash', url: 'https://unsplash.com/photos/Py3kK2wVYoM' },
    mood: 'smoke',
  },
  philosophy: {
    id: 'philosophy',
    ...set('philosophy', [720, 1200, 1800]),
    sizes: '(max-width: 900px) 86vw, 45vw',
    position: '50% 40%',
    alt: 'Warm light falling across a collarbone and the curve of a neck',
    credit: { name: 'photoloord Anu', source: 'Unsplash', url: 'https://unsplash.com/photos/CywW4f6KRXw' },
    mood: 'silk',
  },
  atelier: {
    id: 'atelier',
    ...set('atelier', [720, 1200, 1800]),
    sizes: '(max-width: 900px) 40vw, 20vw',
    position: '50% 45%',
    alt: 'Dried flowers emerging from deep shadow',
    credit: { name: 'Juan Boche', source: 'Unsplash', url: 'https://unsplash.com/photos/FV3DZyEqQBI' },
    mood: 'botanical',
  },
  newsletter: {
    id: 'newsletter',
    ...set('newsletter', [720, 1200, 1800]),
    sizes: '(max-width: 900px) 70vw, 40vw',
    position: '50% 50%',
    alt: 'The shadow of a flowering branch on a warm plaster wall',
    credit: { name: 'Valeria Reverdo', source: 'Unsplash', url: 'https://unsplash.com/photos/hLqoaMJYFdM' },
    mood: 'stone',
  },
  discovery: {
    id: 'discovery',
    ...set('discovery', [720, 1200, 1800]),
    sizes: '(max-width: 900px) 60vw, 22vw',
    position: '50% 45%',
    alt: 'The shadow of a flower falling across bare skin in golden light',
    credit: { name: 'Anna Tarazevich', source: 'Unsplash', url: 'https://unsplash.com/photos/HX3MOurRLPE' },
    mood: 'dusk',
  },
};
