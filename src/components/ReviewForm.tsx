import { useEffect, useState } from 'react';
import { ApiError, api } from '../api/client';
import './Reviews.css';

interface MyReview {
  id: number;
  rating: number;
  body: string;
  status: string;
  createdAt: string;
}

const MIN_LENGTH = 20;

/**
 * Lets a signed-in reader leave one review.
 *
 * It is explicit that the review is read before publication — promising
 * instant publication and then moderating would feel like censorship, whereas
 * saying so upfront reads as care.
 */
export const ReviewForm = () => {
  const [existing, setExisting] = useState<MyReview | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get<MyReview | null>('/api/reviews/mine')
      .then((resp) => {
        if (!cancelled) {
          setExisting(resp);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (rating === 0) {
      setError('Please choose a rating.');
      return;
    }
    if (body.trim().length < MIN_LENGTH) {
      setError(`Please write at least ${MIN_LENGTH} characters.`);
      return;
    }
    setSubmitting(true);
    try {
      const saved = await api.post<MyReview>('/api/reviews', { rating, body: body.trim() });
      setExisting(saved);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not send your review. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!loaded) return null;

  if (existing) {
    return (
      <div className="glass-panel review-form-panel" id="review">
        <h3>Thank you for your review</h3>
        <p className="review-form-intro">
          {existing.status === 'approved'
            ? 'It’s live on the home page — thank you for helping other beginners decide.'
            : 'Your coach reads every review before it goes on the site. It’ll appear shortly.'}
        </p>
        <p className="review-body">{existing.body}</p>
      </div>
    );
  }

  return (
    <div className="glass-panel review-form-panel" id="review">
      <h3>Leave a review</h3>
      <p className="review-form-intro">
        How was your session? Your coach reads every review before it appears on the site.
      </p>

      <form onSubmit={handleSubmit}>
        {error && <div className="auth-error">{error}</div>}

        <div className="rating-picker" role="group" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              className={`rating-star${value <= rating ? ' on' : ''}`}
              onClick={() => setRating(value)}
              aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
              aria-pressed={value === rating}
            >
              {value <= rating ? '★' : '☆'}
            </button>
          ))}
        </div>

        <label htmlFor="review-body" className="booking-label">
          Your review
        </label>
        <textarea
          id="review-body"
          className="review-textarea"
          value={body}
          maxLength={2000}
          placeholder="What did you work on, and what changed for you?"
          onChange={(e) => setBody(e.target.value)}
        />
        <p className="review-status">
          {body.trim().length < MIN_LENGTH
            ? `${MIN_LENGTH - body.trim().length} more characters`
            : `${body.trim().length} characters`}
        </p>

        <button type="submit" className="btn-primary full-width" disabled={submitting}>
          {submitting ? 'Sending…' : 'Send review'}
        </button>
      </form>
    </div>
  );
};

export default ReviewForm;
