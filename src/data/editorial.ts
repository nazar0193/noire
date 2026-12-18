/**
 * Editorial photography for campaign / atmosphere sections.
 * `src` stays empty until the shortlisted Unsplash/Pexels images are approved
 * and downloaded into public/editorial; until then EditorialArt draws a
 * procedural composition in the same mood so the layout is complete.
 */
export type EditorialSlot = {
  id: 'campaign' | 'philosophy' | 'ritual' | 'atelier' | 'newsletter' | 'discovery';
  src?: string;
  alt: string;
  credit?: { name: string; source: 'Unsplash' | 'Pexels'; url: string };
  mood: 'smoke' | 'silk' | 'botanical' | 'stone' | 'dusk';
};

export const EDITORIAL: Record<EditorialSlot['id'], EditorialSlot> = {
  campaign: { id: 'campaign', alt: 'Campaign image', mood: 'smoke' },
  philosophy: { id: 'philosophy', alt: 'Philosophy image', mood: 'silk' },
  ritual: { id: 'ritual', alt: 'Ritual image', mood: 'dusk' },
  atelier: { id: 'atelier', alt: 'Atelier image', mood: 'botanical' },
  newsletter: { id: 'newsletter', alt: 'Newsletter image', mood: 'stone' },
  discovery: { id: 'discovery', alt: 'Discovery image', mood: 'dusk' },
};
