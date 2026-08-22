import { describe, it, expect } from 'vitest';
import { BOOK_ASIN, purchaseUrl } from './book';

describe('purchaseUrl', () => {
  it('sends each reader to the Amazon that ships to them', () => {
    // Same book, same ASIN — only the storefront changes.
    expect(purchaseUrl('IT')).toBe(`https://www.amazon.it/dp/${BOOK_ASIN}`);
    expect(purchaseUrl('SE')).toBe(`https://www.amazon.se/dp/${BOOK_ASIN}`);
    expect(purchaseUrl('GB')).toBe(`https://www.amazon.co.uk/dp/${BOOK_ASIN}`);
    expect(purchaseUrl('US')).toBe(`https://www.amazon.com/dp/${BOOK_ASIN}`);
  });

  it('routes countries with no Amazon of their own to one that delivers', () => {
    // Sending a Dane to amazon.com means import fees and a fortnight's wait.
    expect(purchaseUrl('DK')).toBe(`https://www.amazon.se/dp/${BOOK_ASIN}`);
    expect(purchaseUrl('AT')).toBe(`https://www.amazon.de/dp/${BOOK_ASIN}`);
    expect(purchaseUrl('PT')).toBe(`https://www.amazon.es/dp/${BOOK_ASIN}`);
  });

  it('falls back to .com, which sells everywhere', () => {
    expect(purchaseUrl('KE')).toBe(`https://www.amazon.com/dp/${BOOK_ASIN}`);
    expect(purchaseUrl('')).toBe(`https://www.amazon.com/dp/${BOOK_ASIN}`);
  });

  it('accepts a lower-case code, since locales hand them back either way', () => {
    expect(purchaseUrl('it')).toBe(`https://www.amazon.it/dp/${BOOK_ASIN}`);
  });

  it('carries no tracking parameters', () => {
    // The URL Amazon shows in the bar is full of search-session junk that goes
    // stale and leaks how the page was found.
    expect(purchaseUrl('IT')).not.toContain('?');
  });
});
