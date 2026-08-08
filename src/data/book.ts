/**
 * The book this site is the companion to.
 *
 * ⚠️ When the book goes live, set PURCHASE_URL to the real listing. That single
 * change turns the "Coming soon" button into a working buy button everywhere —
 * nothing else needs editing.
 */

export const BOOK_TITLE = 'Python Made Simple';
export const BOOK_SUBTITLE = 'The Beginner-Friendly Crash Course to Start Coding Fast';

/**
 * Amazon listing. Kept in the short /dp/ASIN form on purpose: the long URL
 * Amazon gives you is full of search-session tracking that would go stale and
 * leak how the link was found.
 */
export const PURCHASE_URL = 'https://www.amazon.com/dp/B0HC46YNP6';

/**
 * How a reader gets their access code. Amazon ships identical copies, so a
 * unique code cannot be printed in each one — the book carries a link to
 * /redeem instead, and the code is issued there.
 */
export const ACCESS_ID_LOCATION =
  'Follow the link in the bonus section at the end of the book to claim your personal access ID.';

export const BOOK_HIGHLIGHTS = [
  'No confusing jargon and no endless theory — clear lessons you can follow from zero.',
  '21 chapters, from your first line of code to classes, files and real projects.',
  '4 complete projects you can show an employer: a calculator, a password generator, a chatbot and a task manager.',
  'A built-in safety net: a troubleshooting guide for the 50 errors beginners actually hit.',
];
