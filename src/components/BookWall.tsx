/**
 * The wall a trial reader meets, and the way through it.
 *
 * Two things live here because they are the same conversation:
 *
 * - `BookWallModal` — what a locked module says when it's clicked. It offers
 *   the book, and it offers the code box for someone who already bought it.
 * - `BookCTA` — the standing offer, bottom-right on every page, for anyone
 *   without the book.
 *
 * The code box matters more than it looks: `/claim-book` upgrades the account
 * in place, so nobody has to register a second time and lose the exercises
 * they already finished. Losing that work at the exact moment someone decides
 * to pay would be the surest way to make them change their mind.
 */
import { useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import { purchaseUrl, BOOK_TITLE } from '../data/book';
import { useAuth } from '../context/AuthContext';
import { useEntitlements } from '../context/EntitlementsContext';
import { accessSummary } from '../data/access';
import type { Entitlements } from '../data/access';
import './BookWall.css';

/** The buy button, or an honest "not yet" while the book has no ASIN. */
const BuyButton = ({ block = false }: { block?: boolean }) => {
  const className = `book-buy-btn${block ? ' full-width' : ''}`;
  const url = purchaseUrl();
  if (!url) {
    return (
      <button type="button" className={className} disabled>
        {BOOK_TITLE} — coming soon
      </button>
    );
  }
  return (
    <a className={className} href={url} target="_blank" rel="noreferrer">
      Get {BOOK_TITLE} →
    </a>
  );
};

interface ModalProps {
  onClose: () => void;
  /** Module the reader tried to open, if the modal came from the wall. */
  moduleTitle?: string;
}

export const BookWallModal = ({ onClose, moduleTitle }: ModalProps) => {
  const { entitlements, apply } = useEntitlements();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [claiming, setClaiming] = useState(false);
  const [done, setDone] = useState(false);

  // Escape closes it. A modal you can only leave by finding the right pixel is
  // a trap, and this one is shown to people who are already frustrated.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const claim = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setClaiming(true);
    try {
      const next = await api.post<Entitlements>('/api/auth/claim-book', { bookId: code.trim() });
      apply(next);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not check that code. Try again?');
    } finally {
      setClaiming(false);
    }
  };

  const awaiting = entitlements?.awaitingActivation === true;

  return (
    <div className="book-wall-backdrop" onClick={onClose} role="presentation">
      <div
        className="book-wall-modal glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-wall-title"
      >
        <button className="book-wall-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        {done ? (
          <>
            <h2 id="book-wall-title">You're in 🎉</h2>
            <p>
              Every module is unlocked and your free coaching session is waiting for you.
              Nothing you've already finished was lost.
            </p>
            <button className="btn-primary full-width" onClick={onClose}>
              Back to the exercises
            </button>
          </>
        ) : awaiting ? (
          <>
            <h2 id="book-wall-title">We're checking your order</h2>
            <p>
              You gave us your BoD order number and we're matching it by hand — usually
              within a day. Until then you have the first four modules, so you can keep
              going. We'll email you the moment it's done.
            </p>
            <button className="btn-primary full-width" onClick={onClose}>
              Keep practising
            </button>
          </>
        ) : (
          <>
            <h2 id="book-wall-title">
              {moduleTitle ? `“${moduleTitle}” comes with the book` : 'This part comes with the book'}
            </h2>
            <p>
              Your free trial covers the first four modules. The book unlocks all
              <strong> 97 exercises</strong> — loops, functions, error handling, classes and
              files — plus a <strong>free 1:1 coaching session</strong> with me.
            </p>

            <BuyButton block />

            <form className="book-wall-claim" onSubmit={claim}>
              <label htmlFor="claim-book-id">Already bought it? Enter your Book Access ID</label>
              <div className="book-wall-claim-row">
                <input
                  id="claim-book-id"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. PYTHON-BOOK-2026"
                  required
                />
                <button type="submit" className="btn-secondary" disabled={claiming || !code.trim()}>
                  {claiming ? 'Checking…' : 'Unlock'}
                </button>
              </div>
              <p className="book-wall-hint">
                Your progress stays exactly where it is — you keep everything you've done.
              </p>
              {error && <div className="auth-error">{error}</div>}
            </form>
          </>
        )}
      </div>
    </div>
  );
};

/**
 * The standing offer. Fixed bottom-right, on every page, for readers without
 * the book — and quietly absent for everyone else.
 */
export const BookCTA = () => {
  const { isAuthenticated } = useAuth();
  const { entitlements } = useEntitlements();
  const [open, setOpen] = useState(false);

  const offer = isAuthenticated && entitlements !== null && !entitlements.hasBook;

  // The button hides itself the instant a code is accepted — but the modal is
  // still open, telling them it worked. Unmounting it there would swallow the
  // confirmation and make a successful unlock look like a bug.
  if (!offer && !open) return null;

  const awaiting = entitlements?.awaitingActivation === true;

  return (
    <>
      {offer && entitlements && (
        <button
          type="button"
          className={`book-float${awaiting ? ' book-float-waiting' : ''}`}
          onClick={() => setOpen(true)}
        >
          <span className="book-float-icon">{awaiting ? '⏳' : '📕'}</span>
          <span className="book-float-text">
            <strong>{awaiting ? 'Order under review' : `Get ${BOOK_TITLE}`}</strong>
            <small>{accessSummary(entitlements)}</small>
          </span>
        </button>
      )}
      {open && <BookWallModal onClose={() => setOpen(false)} />}
    </>
  );
};
