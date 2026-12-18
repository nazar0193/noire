import { useCallback } from 'react';
import { useShop } from '../store/shop';
import { formatPrice } from '../lib/money';

/** Formats a base-currency amount in the shopper's active currency. */
export function usePrice() {
  const currency = useShop((s) => s.currency);
  return useCallback((amount: number) => formatPrice(amount, currency), [currency]);
}
