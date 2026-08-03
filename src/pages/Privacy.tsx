import { Link } from 'react-router-dom';
import {
  BRAND_NAME,
  CONTACT_EMAIL,
  CONTROLLER_LEGAL_NAME,
  CONTROLLER_VAT,
  LEGAL_LAST_UPDATED,
  SITE_NAME,
} from '../data/legal';
import './Legal.css';

/**
 * Privacy policy.
 *
 * Written from what the code actually stores and which third parties it
 * actually talks to — not from a template. If the data model changes, this
 * page has to change with it.
 *
 * It is not legal advice: have it reviewed before relying on it.
 */
const Privacy = () => (
  <div className="legal-page">
    <article className="glass-panel legal-card">
      <h1>Privacy Policy</h1>
      <p className="legal-updated">Last updated: {LEGAL_LAST_UPDATED}</p>

      <h2>Who is responsible for your data</h2>
      <p>
        {SITE_NAME} is a project by {BRAND_NAME}, the pen name of{' '}
        <strong>{CONTROLLER_LEGAL_NAME}</strong>, who is the data controller.
        {CONTROLLER_VAT && <> VAT number: {CONTROLLER_VAT}.</>}
      </p>
      <p>
        For anything in this policy — including a request to see, correct, or delete your
        data — write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>What we collect, and why</h2>
      <table className="legal-table">
        <thead>
          <tr>
            <th>Data</th>
            <th>Why we need it</th>
            <th>Legal basis</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Name and email address</td>
            <td>To create your account, sign you in, and send booking confirmations and reminders</td>
            <td>Performance of a contract</td>
          </tr>
          <tr>
            <td>Password (stored only as a cryptographic hash — never in readable form)</td>
            <td>To keep your account secure</td>
            <td>Performance of a contract</td>
          </tr>
          <tr>
            <td>Book Access ID</td>
            <td>To confirm you own a copy of the book</td>
            <td>Performance of a contract</td>
          </tr>
          <tr>
            <td>Country and age range</td>
            <td>
              To show prices in a currency that makes sense to you, and to understand
              who reads the book
            </td>
            <td>Legitimate interest</td>
          </tr>
          <tr>
            <td>Your exercise progress and points</td>
            <td>To save your place and show the leaderboard</td>
            <td>Performance of a contract</td>
          </tr>
          <tr>
            <td>Coaching bookings: date, time, your timezone, the topic you want to cover, and the repository link if you share one</td>
            <td>To run the session and let your coach prepare for it</td>
            <td>Performance of a contract</td>
          </tr>
          <tr>
            <td>Reviews you choose to write</td>
            <td>To publish on the site once approved</td>
            <td>Consent — you decide whether to write one</td>
          </tr>
          <tr>
            <td>Sign-in timestamps and a log of emails sent to you</td>
            <td>Security, and being able to check whether an email actually went out</td>
            <td>Legitimate interest</td>
          </tr>
        </tbody>
      </table>

      <p>
        We do <strong>not</strong> collect or store your payment card details. Payments are
        handled entirely by Stripe on their own pages; we only receive confirmation that a
        payment succeeded.
      </p>

      <h2>Who else processes your data</h2>
      <p>These are the only third parties involved, and only for the purpose listed:</p>
      <ul>
        <li><strong>Stripe</strong> — payments for coaching sessions</li>
        <li><strong>Resend</strong> — sending the emails you receive from us</li>
        <li><strong>Zoom</strong> — creating the video meeting for your session</li>
        <li><strong>Railway</strong> — hosting the application and its database</li>
        <li><strong>Vercel</strong> — hosting the website itself</li>
      </ul>
      <p>
        Some of these providers are based outside the European Union. Where that is the
        case, transfers rely on the safeguards those providers have in place, such as the
        European Commission's Standard Contractual Clauses.
      </p>

      <h2>Cookies</h2>
      <p>
        We don't use tracking or advertising cookies, and there is no analytics on this
        site. To keep you signed in we store a single authentication token in your
        browser's local storage. It is strictly necessary for the site to work, it is
        removed when you log out, and it is not used to follow you anywhere.
      </p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Account data and learning progress: for as long as your account exists.</li>
        <li>Coaching bookings and payment records: kept as long as required for accounting and tax purposes.</li>
        <li>Email logs and sign-in records: 24 months.</li>
        <li>Reviews: until you ask us to remove yours.</li>
      </ul>
      <p>
        Ask us to delete your account and we will erase your personal data within 30 days,
        except anything we are legally required to keep — for example invoices.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask to access your data, correct it, delete it, receive a copy in a
        portable format, object to processing based on legitimate interest, or restrict
        processing. Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we
        will reply within 30 days. If you believe we've mishandled your data, you can
        complain to your national data protection authority — in Italy, the Garante per la
        protezione dei dati personali.
      </p>

      <h2>Children</h2>
      <p>
        This site is intended for a general audience. If you are under 18, please ask a
        parent or guardian before creating an account or booking a session. Profiles are
        private by default and nothing you do here is public unless you turn it on
        yourself. If you believe a child has given us personal data without appropriate
        consent, write to us and we will delete it.
      </p>

      <h2>Changes</h2>
      <p>
        If this policy changes in a way that matters, we'll update the date at the top and,
        where the change is significant, tell you by email.
      </p>

      <p className="legal-footer-link">
        See also our <Link to="/terms">Terms of Service</Link>.
      </p>
    </article>
  </div>
);

export default Privacy;
