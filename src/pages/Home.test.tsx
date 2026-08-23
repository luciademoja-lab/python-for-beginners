import { screen } from '@testing-library/react';
import Home from './Home';
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';
import { purchaseUrl } from '../data/book';

describe('Home Page', () => {
  beforeEach(() => {
    mockFetch({ '/api/reviews': { reviews: [], averageRating: null, total: 0 } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders hero section correctly', () => {
    renderWithProviders(<Home />);
    expect(screen.getByText('Master Python, One Line at a Time')).toBeInTheDocument();
    // Two honest paths for a stranger: sign up with the book you own, or buy it.
    expect(screen.getByText('I have the book — let me in')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Get the book' }).length).toBeGreaterThan(0);
  });

  it('renders feature cards', () => {
    renderWithProviders(<Home />);
    expect(screen.getByText('Interactive Code Editor')).toBeInTheDocument();
    expect(screen.getByText('Track Your Progress')).toBeInTheDocument();
    expect(screen.getByText('Real-world Projects')).toBeInTheDocument();
  });

  it('tells signed-out visitors about the book and the access ID', () => {
    renderWithProviders(<Home />);
    // Without this a stranger hits a mandatory "Book Access ID" field with no
    // idea what it is or where to find one.
    expect(screen.getByText('Python Made Simple')).toBeInTheDocument();
    expect(screen.getAllByText(/Book Access ID/).length).toBeGreaterThan(0);
    expect(screen.getByText(/free 1:1 coaching session/i)).toBeInTheDocument();
  });

  it('sends visitors to the real listing now that the book is published', () => {
    renderWithProviders(<Home />);
    // The book has an ASIN, so the CTA must be a working link, not the
    // disabled "Coming soon" placeholder.
    // The hero and the book section both link out; both must point at the
    // real listing, not at the disabled placeholder.
    const ctas = screen.getAllByRole('link', { name: 'Get the book' });
    expect(ctas.length).toBe(2);
    for (const cta of ctas) {
      expect(cta).toHaveAttribute('href', purchaseUrl());
      expect(cta).toHaveAttribute('target', '_blank');
    }
    expect(screen.queryByText('Coming soon')).not.toBeInTheDocument();
  });
});
