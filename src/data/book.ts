/**
 * The book this site is the companion to.
 *
 * ⚠️ Everything hinges on BOOK_ASIN. Empty it and every buy button in the app
 * turns back into a disabled "Coming soon" on its own — that is the switch,
 * there is nothing else to edit.
 */
import { guessCountryCode } from './profile';

export const BOOK_TITLE = 'Python Made Simple';
export const BOOK_SUBTITLE = 'The Beginner-Friendly Crash Course to Start Coding Fast';

/**
 * Amazon's id for the book — the same on every marketplace.
 *
 * Only the ASIN is stored, never a full listing URL: the address Amazon shows
 * in the bar is stuffed with search-session parameters (`crid`, `dib`, `sr`)
 * that go stale and leak how the page was found.
 */
export const BOOK_ASIN = 'B0HC46YNP6';

/**
 * Which Amazon a visitor should be sent to.
 *
 * A book sold on every marketplace still has to be bought on the *right* one:
 * an Italian sent to amazon.com sees import fees and a two-week delivery, and
 * most of them leave. Countries with no Amazon of their own are mapped to the
 * store that actually ships to them; anything unlisted falls back to .com,
 * which sells worldwide.
 */
const MARKETPLACES: Record<string, string> = {
  US: 'amazon.com',
  CA: 'amazon.ca',
  GB: 'amazon.co.uk',
  IE: 'amazon.co.uk',
  DE: 'amazon.de',
  AT: 'amazon.de',
  CH: 'amazon.de',
  FR: 'amazon.fr',
  BE: 'amazon.fr',
  LU: 'amazon.fr',
  MC: 'amazon.fr',
  IT: 'amazon.it',
  ES: 'amazon.es',
  PT: 'amazon.es',
  NL: 'amazon.nl',
  PL: 'amazon.pl',
  SE: 'amazon.se',
  // The Nordics have no store of their own; .se is the one that ships there.
  DK: 'amazon.se',
  FI: 'amazon.se',
  NO: 'amazon.se',
  JP: 'amazon.co.jp',
  AU: 'amazon.com.au',
  NZ: 'amazon.com.au',
  IN: 'amazon.in',
};

const DEFAULT_MARKETPLACE = 'amazon.com';

/**
 * The buy link for this visitor. Returns '' while the book has no ASIN, which
 * is what every caller checks before drawing a working button.
 *
 * The country comes from the browser locale, not from the account: the home
 * page sells to people who haven't signed up yet. Pass one explicitly to
 * override — a signed-in reader's `country` is a better signal when you have it.
 */
export const purchaseUrl = (countryCode?: string): string => {
  if (!BOOK_ASIN) return '';
  const country = (countryCode || guessCountryCode()).toUpperCase();
  const store = MARKETPLACES[country] ?? DEFAULT_MARKETPLACE;
  return `https://www.${store}/dp/${BOOK_ASIN}`;
};

/**
 * Where a reader finds their access code.
 *
 * ⚠️ This used to describe /redeem, a page that emailed a personal code to
 * whatever address was typed in. It was removed in August 2026 after being
 * used to send mail to strangers: a form that emails an arbitrary address is
 * a weapon, whatever it was built for. The code is printed in the book, and
 * the sign-up form is the only place it's entered.
 */
export const ACCESS_ID_LOCATION =
  'Your Book Access ID is in the bonus section at the end of the book — enter it when you sign up.';

export const BOOK_HIGHLIGHTS = [
  'No confusing jargon and no endless theory — clear lessons you can follow from zero.',
  '21 chapters, from your first line of code to classes, files and real projects.',
  '4 complete projects you can show an employer: a calculator, a password generator, a chatbot and a task manager.',
  'A built-in safety net: a troubleshooting guide for the 50 errors beginners actually hit.',
];
