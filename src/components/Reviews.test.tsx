import { screen, waitFor } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';
import { Reviews } from './Reviews';

const review = (id: number, rating = 5) => ({
  id,
  rating,
  body: `Review number ${id}, long enough to look like a real sentence.`,
  authorName: `Reader ${id}`,
  authorCountry: 'IT',
  hadCoachingSession: id === 1,
  createdAt: '2026-08-01T10:00:00Z',
});

describe('Reviews section', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders nothing when there are no reviews', async () => {
    mockFetch({ '/api/reviews': { reviews: [], averageRating: null, total: 0 } });
    const { container } = renderWithProviders(<Reviews />);
    await waitFor(() => expect(container.querySelector('.reviews-section')).toBeNull());
    // An almost-empty reviews section tells visitors nobody has bought yet.
    expect(screen.queryByText('What readers say')).not.toBeInTheDocument();
  });

  it('renders nothing when the API fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new Error('network down');
    }));
    const { container } = renderWithProviders(<Reviews />);
    await waitFor(() => expect(container.querySelector('.reviews-section')).toBeNull());
  });

  it('shows the reviews and the average once the backend returns them', async () => {
    mockFetch({
      '/api/reviews': {
        reviews: [review(1), review(2, 4), review(3)],
        averageRating: 4.7,
        total: 3,
      },
    });
    renderWithProviders(<Reviews />);
    expect(await screen.findByText('What readers say')).toBeInTheDocument();
    expect(screen.getByText(/4.7/)).toBeInTheDocument();
    expect(screen.getByText(/Review number 1/)).toBeInTheDocument();
    expect(screen.getByText(/Review number 3/)).toBeInTheDocument();
  });

  it('marks only the authors who actually had a coaching session', async () => {
    mockFetch({
      '/api/reviews': {
        reviews: [review(1), review(2), review(3)],
        averageRating: 5,
        total: 3,
      },
    });
    renderWithProviders(<Reviews />);
    await screen.findByText('What readers say');
    // Only review 1 has hadCoachingSession: true.
    expect(screen.getAllByText(/coaching client/)).toHaveLength(1);
  });
});
