import { useEffect, useState } from 'react';
import { api } from '../api/client';
import './Reviews.css';

interface PublicReview {
  id: number;
  rating: number;
  body: string;
  authorName: string;
  authorCountry: string | null;
  hadCoachingSession: boolean;
  createdAt: string;
}

interface PublicReviewsResponse {
  reviews: PublicReview[];
  averageRating: number | null;
  total: number;
}

const Stars = ({ rating }: { rating: number }) => (
  <span className="review-stars" aria-label={`${rating} out of 5`}>
    <span aria-hidden="true">{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</span>
  </span>
);

const countryFlag = (code: string | null) => {
  if (!code || code.length !== 2) return null;
  // Regional indicator symbols: 'IT' -> 🇮🇹
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65),
  );
};

/**
 * Reader reviews on the home page.
 *
 * Renders nothing at all when the API returns no reviews. The backend already
 * withholds them below its threshold, so an almost-empty section — which would
 * tell visitors nobody has bought yet — can never appear.
 */
export const Reviews = () => {
  const [data, setData] = useState<PublicReviewsResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get<PublicReviewsResponse>('/api/reviews')
      .then((resp) => {
        if (!cancelled) setData(resp);
      })
      .catch(() => {
        /* nothing to show is a perfectly good outcome here */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data || data.reviews.length === 0) return null;

  return (
    <section className="reviews-section">
      <div className="reviews-header text-center">
        <h2>What readers say</h2>
        {data.averageRating !== null && (
          <p className="reviews-average">
            <Stars rating={Math.round(data.averageRating)} />{' '}
            <strong>{data.averageRating.toFixed(1)}</strong> out of 5 · {data.total}{' '}
            {data.total === 1 ? 'review' : 'reviews'}
          </p>
        )}
      </div>

      <div className="reviews-grid">
        {data.reviews.map((review) => (
          <blockquote key={review.id} className="review-card glass-panel">
            <Stars rating={review.rating} />
            <p className="review-body">{review.body}</p>
            <footer className="review-author">
              {review.authorName}
              {countryFlag(review.authorCountry) && (
                <span className="review-flag"> {countryFlag(review.authorCountry)}</span>
              )}
              {review.hadCoachingSession && (
                <span className="review-verified" title="Had a 1:1 coaching session">
                  {' '}· coaching client
                </span>
              )}
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
};

export default Reviews;
