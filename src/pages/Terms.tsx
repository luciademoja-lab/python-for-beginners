import { Link } from 'react-router-dom';
import {
  BRAND_NAME,
  CONTACT_EMAIL,
  CONTROLLER_LEGAL_NAME,
  CONTROLLER_VAT,
  LEGAL_LAST_UPDATED,
  SITE_NAME,
} from '../data/legal';
import { usePricing } from '../hooks/usePricing';
import './Legal.css';

/**
 * Terms of service.
 *
 * These describe the rules the application already enforces — the free first
 * session, the 7-day notice, the 40-minute length, the cancellation behaviour.
 * If the booking rules change in code, this page has to change too.
 *
 * Not legal advice: have it reviewed before relying on it.
 */
const Terms = () => {
  const { price } = usePricing();

  return (
    <div className="legal-page">
      <article className="glass-panel legal-card">
        <h1>Terms of Service</h1>
        <p className="legal-updated">Last updated: {LEGAL_LAST_UPDATED}</p>

        <h2>Who you're dealing with</h2>
        <p>
          {SITE_NAME} is operated by {BRAND_NAME}, the pen name of{' '}
          <strong>{CONTROLLER_LEGAL_NAME}</strong>.
          {CONTROLLER_VAT && <> VAT number: {CONTROLLER_VAT}.</>} You can reach us at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>

        <h2>Who can use this site</h2>
        <p>
          Access requires a Book Access ID, printed in your copy of the book. One ID is
          intended for one reader. If you are under 18, please ask a parent or guardian
          before signing up or booking a session.
        </p>

        <h2>Your account</h2>
        <p>
          Keep your password to yourself — you're responsible for what happens under your
          account. Tell us straight away if you think someone else has got into it. We may
          suspend accounts that abuse the service, share access, or behave abusively
          towards the coach or other learners.
        </p>

        <h2>Coaching sessions</h2>
        <ul>
          <li>Every reader gets <strong>one free 1:1 session</strong>. Later sessions cost {price}.</li>
          <li>Sessions last <strong>40 minutes</strong> and take place on Zoom.</li>
          <li>
            Bookings need at least <strong>7 days' notice</strong>: the earliest slot you can
            choose is 8 days from today. This gives your coach time to prepare for the topic
            you submitted.
          </li>
          <li>
            You'll receive a confirmation email, and a reminder with the Zoom link about an
            hour before the session starts.
          </li>
          <li>
            If you cancel a free session, your free session becomes available again — you
            don't lose it.
          </li>
          <li>
            If your coach has to cancel, you'll be offered another slot or a full refund,
            whichever you prefer.
          </li>
        </ul>

        <h2>Payments and refunds</h2>
        <p>
          Payments are processed by Stripe. Prices are charged in euro; if you're outside
          the euro area you may be shown and charged an equivalent amount in your own
          currency, including Stripe's conversion fee.
        </p>
        <p>
          As this is a service booked for a specific date, you have the right to withdraw
          within 14 days of booking, provided the session hasn't taken place yet. To
          cancel, use the Coaching page or write to us. Refunds go back to the payment
          method you used.
        </p>
        <p>
          If a session doesn't happen because of a technical problem on our side, you get a
          new slot or a full refund.
        </p>

        <h2>What you write here</h2>
        <p>
          Reviews and the topics you submit stay yours. By submitting a review you allow us
          to publish it on this site alongside your first name and country. Every review is
          read before it appears, and we may decline to publish one that is abusive,
          off-topic, or reveals someone else's personal information. Ask us and we'll take
          your review down.
        </p>
        <p>
          Don't upload or link to anything you don't have the right to share, and don't put
          other people's personal data in the fields on this site.
        </p>

        <h2>The book and the exercises</h2>
        <p>
          The book, the exercises and the material on this site are protected by copyright.
          You may use them to learn, including in your own projects. You may not
          redistribute, resell, or republish them.
        </p>

        <h2>What we don't promise</h2>
        <p>
          We work hard to keep the site available and the material accurate, but we can't
          promise it will always be reachable or entirely free of mistakes. Coaching is
          teaching, not a guarantee of any particular result — learning to code depends
          mostly on the work you put in.
        </p>
        <p>
          Nothing here limits rights you have as a consumer under the law of the country
          where you live.
        </p>

        <h2>Changes</h2>
        <p>
          We may update these terms. If a change is significant, we'll tell you by email.
          Bookings already made are governed by the terms in force when you made them.
        </p>

        <h2>Governing law</h2>
        <p>
          These terms are governed by Italian law. If you're a consumer, you keep the
          protection of the mandatory rules of your own country of residence, and you can
          bring proceedings in your local courts.
        </p>

        <p className="legal-footer-link">
          See also our <Link to="/privacy">Privacy Policy</Link>.
        </p>
      </article>
    </div>
  );
};

export default Terms;
