import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { PRODUCTS, priceFor } from '../data/products';
import { BASE_CURRENCY, type CurrencyCode } from '../lib/money';

export type CartLine = { productId: string; ml: number; qty: number };

type ShopState = {
  cart: CartLine[];
  wishlist: string[];
  currency: CurrencyCode;
  addToCart: (productId: string, ml: number, qty?: number) => void;
  setQty: (productId: string, ml: number, qty: number) => void;
  removeLine: (productId: string, ml: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  setCurrency: (c: CurrencyCode) => void;
};

const MAX_QTY = 9;

export const useShop = create<ShopState>()(
  persist(
    (set) => ({
      cart: [],
      wishlist: [],
      currency: BASE_CURRENCY,
      addToCart: (productId, ml, qty = 1) =>
        set((s) => {
          const existing = s.cart.find((l) => l.productId === productId && l.ml === ml);
          if (existing) {
            return {
              cart: s.cart.map((l) =>
                l === existing ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l,
              ),
            };
          }
          return { cart: [...s.cart, { productId, ml, qty: Math.min(MAX_QTY, qty) }] };
        }),
      setQty: (productId, ml, qty) =>
        set((s) => ({
          cart:
            qty <= 0
              ? s.cart.filter((l) => !(l.productId === productId && l.ml === ml))
              : s.cart.map((l) =>
                  l.productId === productId && l.ml === ml
                    ? { ...l, qty: Math.min(MAX_QTY, qty) }
                    : l,
                ),
        })),
      removeLine: (productId, ml) =>
        set((s) => ({ cart: s.cart.filter((l) => !(l.productId === productId && l.ml === ml)) })),
      clearCart: () => set({ cart: [] }),
      toggleWishlist: (productId) =>
        set((s) => ({
          wishlist: s.wishlist.includes(productId)
            ? s.wishlist.filter((id) => id !== productId)
            : [...s.wishlist, productId],
        })),
      setCurrency: (currency) => set({ currency }),
    }),
    {
      name: 'noire-shop',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Drop lines that refer to products no longer in the catalogue.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ShopState>;
        const ids = new Set(PRODUCTS.map((x) => x.id));
        return {
          ...current,
          ...p,
          cart: (p.cart ?? []).filter((l) => ids.has(l.productId) && l.qty > 0),
          wishlist: (p.wishlist ?? []).filter((id) => ids.has(id)),
        };
      },
    },
  ),
);

export const MAX_LINE_QTY = MAX_QTY;

export function cartTotals(cart: CartLine[]) {
  let subtotal = 0;
  let count = 0;
  for (const l of cart) {
    const p = PRODUCTS.find((x) => x.id === l.productId);
    if (!p) continue;
    subtotal += priceFor(p, l.ml) * l.qty;
    count += l.qty;
  }
  // Complimentary delivery above 100 000 ₸, otherwise a flat courier fee.
  const shipping = subtotal === 0 || subtotal >= 100000 ? 0 : 3500;
  return { subtotal, count, shipping, total: subtotal + shipping };
}

export const FREE_SHIPPING_FROM = 100000;
