import { Link } from 'react-router-dom';
import {
  ACCESS_ID_LOCATION,
  BOOK_HIGHLIGHTS,
  BOOK_SUBTITLE,
  BOOK_TITLE,
  PURCHASE_URL,
} from '../data/book';
import { BRAND_NAME } from '../data/legal';
import './BookPromo.css';

/**
 * What a visitor who hasn't bought the book sees.
 *
 * Without this the site is the companion to a product it never names: a
 * stranger lands on the home page, clicks "start learning", and hits a
 * mandatory "Book Access ID" field they've never heard of. This section exists
 * to explain what the book is, what comes with it, and where the ID comes from
 * — before the sign-up form asks for it.
 */
export const BookPromo = () => (
  <section className="book-promo" id="book">
    <div className="book-promo-intro text-center">
      <p className="book-promo-eyebrow">The book behind this site</p>
      <h2>{BOOK_TITLE}</h2>
      <p className="book-promo-subtitle">{BOOK_SUBTITLE}</p>
      <p className="book-promo-author">by {BRAND_NAME}</p>
    </div>

    <div className="book-promo-body">
      <div className="glass-panel book-promo-card">
        <h3>What's inside</h3>
        <ul className="book-highlights">
          {BOOK_HIGHLIGHTS.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        {PURCHASE_URL ? (
          <a
            href={PURCHASE_URL}
            className="btn-primary large-btn book-cta"
            target="_blank"
            rel="noreferrer"
          >
            Get the book
          </a>
        ) : (
          <>
            <button type="button" className="btn-primary large-btn book-cta" disabled>
              Coming soon
            </button>
            <p className="book-promo-note">
              The book is on its way. This site is already live and waiting for you.
            </p>
          </>
        )}
      </div>

      <div className="glass-panel book-promo-card book-promo-included">
        <h3>Every copy also gets</h3>
        <ul className="book-highlights">
          <li>
            <strong>A free 1:1 coaching session.</strong> Forty minutes on Zoom with your
            coach, to get unstuck on whatever is blocking you. One per reader, free.
          </li>
          <li>
            <strong>97 interactive exercises</strong> that run in your browser — nothing to
            install, and your code is checked as you go.
          </li>
          <li>
            <strong>Your progress saved</strong> across six phases, from your first
            <code>print()</code> to classes and files.
          </li>
        </ul>

        <div className="book-access-note">
          <h4>Already have the book?</h4>
          <p>
            You'll find your <strong>Book Access ID</strong> {ACCESS_ID_LOCATION}. Enter it
            when you sign up and everything above unlocks.
          </p>
          <Link to="/register" className="btn-secondary">Redeem my Book Access ID</Link>
        </div>
      </div>
    </div>
  </section>
);

export default BookPromo;
