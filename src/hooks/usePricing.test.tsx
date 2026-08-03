import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch } from '../test-utils';
import { usePricing } from './usePricing';

describe('usePricing', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('shows the euro price alone when there is no conversion', async () => {
    mockFetch({
      '/api/pricing': {
        amountCents: 3999,
        currency: 'EUR',
        approxCurrency: null,
        approxAmount: null,
        chargedInLocalCurrency: false,
        ratesDate: null,
      },
    });
    const { result } = renderHook(() => usePricing());
    await waitFor(() => expect(result.current.approxCurrency).toBeNull());
    expect(result.current.price).toContain('39.99');
    expect(result.current.approx).toBeNull();
    expect(result.current.approxNote).toBeNull();
  });

  it('adds a rounded local amount when the backend supplies one', async () => {
    mockFetch({
      '/api/pricing': {
        amountCents: 3999,
        currency: 'EUR',
        approxCurrency: 'USD',
        approxAmount: 46,
        chargedInLocalCurrency: false,
        ratesDate: '2026-07-31',
      },
    });
    const { result } = renderHook(() => usePricing());
    await waitFor(() => expect(result.current.approx).not.toBeNull());
    // No decimals: the figure is an estimate and should not pretend otherwise.
    expect(result.current.approx).toMatch(/^≈ .*46$/);
    expect(result.current.approx).not.toContain('.00');
    expect(result.current.approxNote).toBe("you'll be charged in euro");
  });

  it('says the reader pays in their own currency when Adaptive Pricing is on', async () => {
    mockFetch({
      '/api/pricing': {
        amountCents: 3999,
        currency: 'EUR',
        approxCurrency: 'USD',
        approxAmount: 48,
        chargedInLocalCurrency: true,
        ratesDate: '2026-07-31',
      },
    });
    const { result } = renderHook(() => usePricing());
    await waitFor(() => expect(result.current.chargedInLocalCurrency).toBe(true));
    expect(result.current.approxNote).toBe("you'll pay in USD at checkout");
    // The page must never promise euro while Stripe bills dollars.
    expect(result.current.approxNote).not.toContain('euro');
  });

  it('still shows a price when the API is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new Error('network down');
    }));
    const { result } = renderHook(() => usePricing());
    // The fallback is immediate — a missing price is worse than a euro-only one.
    expect(result.current.price).toContain('39.99');
    expect(result.current.approx).toBeNull();
    await waitFor(() => expect(result.current.price).toContain('39.99'));
  });
});
