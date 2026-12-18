/**
 * NOIRÉ catalogue.
 *
 * Prices are stored once, in the maison's base currency (KZT, whole tenge).
 * Display currency is resolved at render time through lib/money.ts, so adding
 * a currency never touches product data.
 */

export type Family = 'Musk' | 'Amber' | 'Woody' | 'Floral' | 'Green';

export const FAMILIES: { id: Family; line: string }[] = [
  { id: 'Woody', line: 'Smoke, resin and dry timber' },
  { id: 'Amber', line: 'Warmth that lingers on skin' },
  { id: 'Floral', line: 'Petals seen in low light' },
  { id: 'Musk', line: 'The scent of skin, amplified' },
  { id: 'Green', line: 'Leaves, sap and cold air' },
];

export type Size = { ml: number; price: number };

export type BottleLook = {
  /** Glass body tint (attenuation colour). */
  glass: string;
  /** Juice colour. */
  liquid: string;
  /** Liquid fill, 0–1 of the inner cavity. */
  fill: number;
  /** Background accent used for the product page and studio backdrop. */
  backdrop: string;
  /** Rim light colour for dramatic renders. */
  rim: string;
  /** Label paper: ivory or ink. */
  label: 'ivory' | 'ink';
};

export type Product = {
  id: string;
  slug: string;
  number: string;
  name: string;
  family: Family;
  concentration: 'Eau de Parfum' | 'Extrait de Parfum';
  tagline: string;
  description: string;
  story: string;
  notes: { top: string[]; heart: string[]; base: string[] };
  /** 0–1 values used by the scent profile visualisation. */
  profile: { warmth: number; depth: number; freshness: number; sweetness: number };
  sillage: 'Intimate' | 'Moderate' | 'Generous';
  longevity: string;
  perfumer: string;
  year: number;
  sizes: Size[];
  look: BottleLook;
  bestseller?: boolean;
  featured?: boolean;
};

const sizes = (a: number, b: number, c: number): Size[] => [
  { ml: 30, price: a },
  { ml: 50, price: b },
  { ml: 100, price: c },
];

export const PRODUCTS: Product[] = [
  {
    id: 'p01',
    slug: 'silence',
    number: '01',
    name: 'Silence',
    family: 'Musk',
    concentration: 'Eau de Parfum',
    tagline: 'The quiet after the door closes.',
    description:
      'A musk so close to skin it reads as warmth rather than perfume. Cool aldehydes lift and dissolve, leaving iris, white tea and a soft haze of ambrette, the scent of a clean shirt worn for a second day.',
    story:
      'Silence began as an exercise in subtraction. Every draft was made smaller, until what remained was not a fragrance you notice, but one you miss when it is gone.',
    notes: {
      top: ['Aldehydes', 'Pink Pepper', 'Bergamot'],
      heart: ['Orris Butter', 'White Tea', 'Ambrette Seed'],
      base: ['White Musk', 'Cashmeran', 'Hinoki'],
    },
    profile: { warmth: 0.45, depth: 0.35, freshness: 0.7, sweetness: 0.25 },
    sillage: 'Intimate',
    longevity: '6–8 hours',
    perfumer: 'Céline Varaud',
    year: 2019,
    sizes: sizes(54000, 82000, 126000),
    look: {
      glass: '#e9e6df',
      liquid: '#efe7d6',
      fill: 0.78,
      backdrop: '#cfc8bc',
      rim: '#f4efe6',
      label: 'ivory',
    },
    bestseller: true,
    featured: true,
  },
  {
    id: 'p02',
    slug: 'after-hours',
    number: '02',
    name: 'After Hours',
    family: 'Amber',
    concentration: 'Extrait de Parfum',
    tagline: 'A bar that never quite closes.',
    description:
      'Black cardamom and bitter orange open onto a heart of aged rum and cured tobacco leaf. Labdanum and Bourbon vanilla settle late into the night, smooth, dark and faintly sweet, like a last glass poured slowly.',
    story:
      'Composed between midnight and four in the morning across one Almaty winter. The formula was only finished once it smelled the way the city feels when the streets finally empty.',
    notes: {
      top: ['Black Cardamom', 'Bitter Orange', 'Clove Bud'],
      heart: ['Rum Absolute', 'Tobacco Leaf', 'Labdanum'],
      base: ['Bourbon Vanilla', 'Benzoin', 'Smoked Oak'],
    },
    profile: { warmth: 0.92, depth: 0.85, freshness: 0.15, sweetness: 0.7 },
    sillage: 'Generous',
    longevity: '12+ hours',
    perfumer: 'Aurelio Mantegna',
    year: 2021,
    sizes: sizes(68000, 104000, 158000),
    look: {
      glass: '#b9733a',
      liquid: '#7a3d13',
      fill: 0.82,
      backdrop: '#3a2417',
      rim: '#f0a860',
      label: 'ink',
    },
    bestseller: true,
    featured: true,
  },
  {
    id: 'p03',
    slug: 'velvet-smoke',
    number: '03',
    name: 'Velvet Smoke',
    family: 'Woody',
    concentration: 'Eau de Parfum',
    tagline: 'Incense drifting through a stone nave.',
    description:
      'Saffron and birch tar give way to a slow plume of olibanum and suede. Guaiac wood and vetiver ground the composition, soft at the edges and dense at the centre, like smoke caught in a beam of light.',
    story:
      'Inspired by the moment a cathedral door opens onto winter air: the cold rushes in, the incense rushes out, and for a breath the two exist together.',
    notes: {
      top: ['Saffron', 'Birch Tar', 'Elemi'],
      heart: ['Olibanum', 'Suede', 'Black Pepper'],
      base: ['Guaiac Wood', 'Vetiver', 'Papyrus'],
    },
    profile: { warmth: 0.7, depth: 0.95, freshness: 0.25, sweetness: 0.2 },
    sillage: 'Generous',
    longevity: '10–12 hours',
    perfumer: 'Céline Varaud',
    year: 2018,
    sizes: sizes(62000, 96000, 146000),
    look: {
      glass: '#8a8580',
      liquid: '#4c4640',
      fill: 0.8,
      backdrop: '#2a2826',
      rim: '#d9d2c7',
      label: 'ink',
    },
    bestseller: true,
    featured: true,
  },
  {
    id: 'p04',
    slug: 'white-amber',
    number: '04',
    name: 'White Amber',
    family: 'Amber',
    concentration: 'Eau de Parfum',
    tagline: 'Sunlight resting on warm linen.',
    description:
      'An amber with all its heaviness taken out. Mandarin and pink pepper glow above a luminous ambergris accord, while orange blossom and pale sandalwood keep everything soft, radiant and close.',
    story:
      'A study in pale warmth: the colour of honey held up to a window, the feeling of a room in the late afternoon when no one is home.',
    notes: {
      top: ['Mandarin', 'Pink Pepper', 'Neroli'],
      heart: ['Ambergris Accord', 'Orange Blossom', 'Heliotrope'],
      base: ['White Amber', 'Sandalwood', 'Skin Musk'],
    },
    profile: { warmth: 0.8, depth: 0.55, freshness: 0.45, sweetness: 0.55 },
    sillage: 'Moderate',
    longevity: '8–10 hours',
    perfumer: 'Ines Halvorsen',
    year: 2020,
    sizes: sizes(58000, 88000, 134000),
    look: {
      glass: '#e8d4ac',
      liquid: '#e2bf7e',
      fill: 0.76,
      backdrop: '#d8c7a6',
      rim: '#fff1d4',
      label: 'ivory',
    },
    bestseller: true,
  },
  {
    id: 'p05',
    slug: 'midnight-fig',
    number: '05',
    name: 'Midnight Fig',
    family: 'Green',
    concentration: 'Eau de Parfum',
    tagline: 'A fig tree in a walled garden, after dark.',
    description:
      'Crushed fig leaf, cassis bud and bergamot give a green, almost bitter brightness. Beneath it, milky fig flesh and violet leaf turn creamy, resting on cedar and tonka like cool earth after a hot day.',
    story:
      'Written from a memory of a garden in Tbilisi: the sap on the fingers, the dark fruit splitting open, the night still warm from the stone walls.',
    notes: {
      top: ['Fig Leaf', 'Cassis Bud', 'Bergamot'],
      heart: ['Milky Fig', 'Violet Leaf', 'Coconut Water'],
      base: ['Atlas Cedar', 'Tonka Bean', 'Oakmoss'],
    },
    profile: { warmth: 0.5, depth: 0.6, freshness: 0.75, sweetness: 0.45 },
    sillage: 'Moderate',
    longevity: '7–9 hours',
    perfumer: 'Aurelio Mantegna',
    year: 2022,
    sizes: sizes(58000, 88000, 134000),
    look: {
      glass: '#5f6b4a',
      liquid: '#3c4a2a',
      fill: 0.8,
      backdrop: '#262b20',
      rim: '#c8d6a4',
      label: 'ivory',
    },
    featured: true,
  },
  {
    id: 'p06',
    slug: 'the-last-light',
    number: '06',
    name: 'The Last Light',
    family: 'Floral',
    concentration: 'Eau de Parfum',
    tagline: 'The final ten minutes of a summer evening.',
    description:
      'Neroli and petitgrain shimmer like heat above the horizon. Jasmine sambac and apricot skin bloom in the heart, fading into blond woods and a trace of amber, the way the sky keeps its colour after the sun has gone.',
    story:
      'Every summer has one evening that stays with you. This is an attempt to bottle the light of it, golden, brief and already turning to memory.',
    notes: {
      top: ['Neroli', 'Petitgrain', 'Bergamot'],
      heart: ['Jasmine Sambac', 'Apricot Skin', 'Orange Blossom'],
      base: ['Blond Woods', 'Amber', 'Musk'],
    },
    profile: { warmth: 0.65, depth: 0.4, freshness: 0.65, sweetness: 0.6 },
    sillage: 'Moderate',
    longevity: '6–8 hours',
    perfumer: 'Ines Halvorsen',
    year: 2023,
    sizes: sizes(56000, 86000, 130000),
    look: {
      glass: '#e9b98a',
      liquid: '#e39a55',
      fill: 0.78,
      backdrop: '#c98f62',
      rim: '#ffd2a1',
      label: 'ivory',
    },
    bestseller: true,
  },
  {
    id: 'p07',
    slug: 'black-orchid',
    number: '07',
    name: 'Black Orchid',
    family: 'Floral',
    concentration: 'Extrait de Parfum',
    tagline: 'A flower that only opens at night.',
    description:
      'Black plum and saffron open onto a dark floral heart of vanilla orchid, tuberose and Damask rose. Patchouli, raw cacao and a thread of oud draw it down into something velvety, opulent and quietly dangerous.',
    story:
      'The darkest composition in the collection. A floral turned inside out: petals in shadow, perfume as a secret rather than an announcement.',
    notes: {
      top: ['Black Plum', 'Saffron', 'Bergamot'],
      heart: ['Vanilla Orchid', 'Tuberose', 'Damask Rose'],
      base: ['Patchouli', 'Raw Cacao', 'Oud'],
    },
    profile: { warmth: 0.85, depth: 0.9, freshness: 0.1, sweetness: 0.75 },
    sillage: 'Generous',
    longevity: '12+ hours',
    perfumer: 'Céline Varaud',
    year: 2021,
    sizes: sizes(72000, 112000, 168000),
    look: {
      glass: '#4a2a3e',
      liquid: '#2a1022',
      fill: 0.84,
      backdrop: '#1f1219',
      rim: '#e59ab8',
      label: 'ink',
    },
    featured: true,
  },
  {
    id: 'p08',
    slug: 'stillness',
    number: '08',
    name: 'Stillness',
    family: 'Woody',
    concentration: 'Eau de Parfum',
    tagline: 'Cold air in a cedar forest, before snow.',
    description:
      'Shiso and juniper bring a mineral, almost icy clarity. Hinoki, green tea and a quiet lavender form the heart, while moss and vetiver add a damp, grounded calm. It smells like breathing out.',
    story:
      'Made for the quietest hour of the day. Stillness is less a perfume than a pause: a few square metres of forest you can carry with you.',
    notes: {
      top: ['Shiso', 'Juniper Berry', 'Cold Air Accord'],
      heart: ['Hinoki', 'Green Tea', 'Lavender'],
      base: ['Oakmoss', 'Vetiver', 'Ambrette'],
    },
    profile: { warmth: 0.3, depth: 0.55, freshness: 0.9, sweetness: 0.15 },
    sillage: 'Intimate',
    longevity: '6–8 hours',
    perfumer: 'Ines Halvorsen',
    year: 2024,
    sizes: sizes(56000, 86000, 130000),
    look: {
      glass: '#b7c4c2',
      liquid: '#a9bbb5',
      fill: 0.76,
      backdrop: '#8c9895',
      rim: '#eaf4f1',
      label: 'ivory',
    },
  },
];

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);

export const fromPrice = (p: Product) => Math.min(...p.sizes.map((s) => s.price));

export const priceFor = (p: Product, ml: number) =>
  p.sizes.find((s) => s.ml === ml)?.price ?? p.sizes[0].price;

/** Static studio renders produced by /studio (see vite.config.ts). */
export const renderUrl = (p: Product, shot: 'hero' | 'angle' | 'detail' | 'card') =>
  `/renders/${p.slug}-${shot}.webp`;
