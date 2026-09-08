/**
 * A recommendation, at the bottom of the home page: where to go after Python.
 *
 * The one thing on this site that sends people somewhere else, so it sits
 * below the book — under everything that pays for this — rather than
 * competing with "Get the book" at the top.
 *
 * The friendship is stated out loud. A recommendation whose connection is
 * hidden reads as an ad the moment anyone works it out, and this one is worth
 * making honestly: SQL really is the next thing for a beginner heading towards
 * data work, and the site teaches it the same way this one teaches Python —
 * by writing, not by reading.
 */
import { PARTNER_SITE } from '../data/partners';
import './NextStepBanner.css';

export const NextStepBanner = () => (
  <section className="next-step glass-panel" aria-labelledby="next-step-title">
    <div className="next-step-body">
      <p className="next-step-eyebrow">After Python</p>
      <h3 id="next-step-title">{PARTNER_SITE.headline}</h3>
      <p className="next-step-text">{PARTNER_SITE.blurb}</p>
    </div>
    <a
      className="btn-secondary next-step-link"
      href={PARTNER_SITE.url}
      target="_blank"
      // noopener because the new tab must not get a handle on this one;
      // noreferrer because where our readers come from is nobody's business.
      rel="noopener noreferrer"
    >
      {PARTNER_SITE.cta}
    </a>
  </section>
);
