import { screen } from '@testing-library/react';
import Home from './Home';
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';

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
    expect(screen.getByText('I have the book — let me in')).toBeInTheDocument();
    expect(screen.getByText('I already have an account')).toBeInTheDocument();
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

  it('shows "Coming soon" while the book has no purchase link yet', () => {
    renderWithProviders(<Home />);
    expect(screen.getByRole('button', { name: 'Coming soon' })).toBeDisabled();
  });
});
