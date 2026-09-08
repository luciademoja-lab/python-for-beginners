/**
 * Sites recommended from the home page.
 *
 * One place, so the wording and the link never drift apart, and so anyone can
 * see at a glance what this site sends its readers to and why.
 *
 * ⚠️ The recommendation is a plain link — no script, no iframe, no pixel.
 * That matters beyond tidiness: embedding anything from another site would
 * make its analytics a processor of our visitors' data, which would need
 * saying in /privacy and asking about in the cookie banner. A link doesn't.
 * Keep it that way.
 */

export interface PartnerSite {
  url: string;
  headline: string;
  blurb: string;
  cta: string;
}

/**
 * SQLTest.online — Slava's project. Free, donation-funded, 449 exercises with
 * an editor and instant feedback: the same "learn by writing" shape as this
 * site, one skill further along. SQL is the natural next step for a beginner
 * heading towards data work, which the book itself names as a career path.
 */
export const PARTNER_SITE: PartnerSite = {
  url: 'https://sqltest.online/en/',
  headline: 'Learned Python? SQL is the next one.',
  blurb:
    "SQLTest.online is by a friend of mine, and it's free: 449 exercises with " +
    'an editor and instant feedback, no account needed to start. Python gets you ' +
    'the logic; SQL gets you the data — together they open the door to analysis work.',
  cta: 'Practise SQL free →',
};
