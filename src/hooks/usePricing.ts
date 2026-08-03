import { useEffect, useState } from 'react';
import { api } from '../api/client';

interface PricingResponse {
  amountCents: number;
  currency: string;
  approxCurrency: string | null;
  approxAmount: number | null;
  chargedInLocalCurrency: boolean;
  ratesDate: string | null;
}

/** Shown if the API is unreachable, so a price is never missing from the page. */
const FALLBACK: PricingResponse = {
  amountCents: 3999,
  currency: 'EUR',
  approxCurrency: null,
  approxAmount: null,
  chargedInLocalCurrency: false,
  ratesDate: null,
};

const format = (amount: number, currency: string, decimals: number) =>
  new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);

/**
 * The price of a paid coaching session.
 *
 * `price` is what Stripe actually charges, always in euro. `approx` is an
 * indicative amount in the reader's own currency, or null — the backend leaves
 * it out whenever it has no reliable rate, and the page should then simply show
 * the euro price on its own.
 */
export const usePricing = () => {
  const [data, setData] = useState<PricingResponse>(FALLBACK);

  useEffect(() => {
    let cancelled = false;
    api
      .get<PricingResponse>('/api/pricing')
      .then((resp) => {
        if (!cancelled) setData(resp);
      })
      .catch(() => {
        /* keep the fallback: a missing price is worse than a euro-only one */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const price = format(data.amountCents / 100, data.currency, 2);

  const approx =
    data.approxCurrency && data.approxAmount
      ? `≈ ${format(data.approxAmount, data.approxCurrency, 0)}`
      : null;

  /**
   * The sentence shown under the price. It comes from the same flag the
   * backend uses, so the page can never claim one thing while Stripe does
   * another — the two cannot drift apart.
   */
  const approxNote = !approx
    ? null
    : data.chargedInLocalCurrency
      ? `you'll pay in ${data.approxCurrency} at checkout`
      : "you'll be charged in euro";

  return {
    price,
    approx,
    approxNote,
    approxCurrency: data.approxCurrency,
    chargedInLocalCurrency: data.chargedInLocalCurrency,
  };
};

export default usePricing;
