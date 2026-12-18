/**
 * Currency layer. Catalogue prices are stored in the base currency (KZT).
 * To support another market, add an entry to CURRENCIES; the active currency
 * lives in the preferences store and every price goes through formatPrice().
 */
export type CurrencyCode = 'KZT' | 'EUR' | 'USD';

type CurrencyDef = {
  code: CurrencyCode;
  symbol: string;
  /** Units of this currency per 1 KZT. Static demo rates. */
  rate: number;
  position: 'before' | 'after';
  decimals: number;
  /** Prices are rounded to this step after conversion, as boutiques do. */
  roundTo: number;
};

export const BASE_CURRENCY: CurrencyCode = 'KZT';

export const CURRENCIES: Record<CurrencyCode, CurrencyDef> = {
  KZT: { code: 'KZT', symbol: '₸', rate: 1, position: 'after', decimals: 0, roundTo: 1 },
  EUR: { code: 'EUR', symbol: '€', rate: 1 / 560, position: 'before', decimals: 0, roundTo: 5 },
  USD: { code: 'USD', symbol: '$', rate: 1 / 515, position: 'before', decimals: 0, roundTo: 5 },
};

export function convert(amountBase: number, code: CurrencyCode): number {
  const c = CURRENCIES[code];
  const raw = amountBase * c.rate;
  return c.roundTo > 1 ? Math.round(raw / c.roundTo) * c.roundTo : Math.round(raw);
}

/** "126 000 ₸" — thin non-breaking grouping, the way a printed price list reads. */
export function formatPrice(amountBase: number, code: CurrencyCode = BASE_CURRENCY): string {
  const c = CURRENCIES[code];
  const value = convert(amountBase, code);
  const digits = value
    .toFixed(c.decimals)
    .replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
  return c.position === 'before' ? `${c.symbol}${digits}` : `${digits}\u00A0${c.symbol}`;
}

/** Unit price ("1 260 ₸ / ml", "€2.25 / ml"): converted without boutique rounding. */
export function formatPerMl(amountBase: number, ml: number, code: CurrencyCode = BASE_CURRENCY): string {
  const c = CURRENCIES[code];
  const v = (amountBase / ml) * c.rate;
  const digits = code === 'KZT' ? Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F') : v.toFixed(2);
  return `${c.position === 'before' ? c.symbol + digits : digits + '\u00A0' + c.symbol} / ml`;
}
