import { PRODUCTS, priceFor, productById, type Product } from './products';

/**
 * Anything that can sit in the bag. Fragrances are keyed by product id + size;
 * the Discovery Set is a single non-fragrance item with its own id.
 */
export const DISCOVERY_SET = {
  id: 'discovery-set',
  name: 'The Discovery Set',
  /** 8 × 2 ml, one vial of each composition. */
  vials: 8,
  vialMl: 2,
  price: 32000,
  /** Credited against a 100 ml flacon (demo copy, not a real voucher). */
  credit: 32000,
  href: '/discovery-set',
  image: '/renders/discovery-set.webp',
} as const;

export type LineView =
  | { kind: 'product'; product: Product; title: string; number: string; meta: string; unit: number; href: string }
  | { kind: 'set'; title: string; number: string; meta: string; unit: number; href: string; image: string };

export function lineView(productId: string, ml: number): LineView | null {
  if (productId === DISCOVERY_SET.id) {
    return {
      kind: 'set',
      title: DISCOVERY_SET.name,
      number: `${DISCOVERY_SET.vials} × ${DISCOVERY_SET.vialMl} ml`,
      meta: 'One vial of every composition',
      unit: DISCOVERY_SET.price,
      href: DISCOVERY_SET.href,
      image: DISCOVERY_SET.image,
    };
  }
  const p = productById(productId);
  if (!p) return null;
  return {
    kind: 'product',
    product: p,
    title: p.name,
    number: `Nº${p.number}`,
    meta: `${p.concentration} · ${ml} ml`,
    unit: priceFor(p, ml),
    href: `/fragrance/${p.slug}`,
  };
}

/** Ids the bag accepts (used to drop stale lines from storage). */
export const SELLABLE_IDS = new Set([...PRODUCTS.map((p) => p.id), DISCOVERY_SET.id]);
