import { screen } from '@testing-library/react';
import Scores from './Scores';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';

describe('Scores Page', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders the leaderboard from the API', async () => {
    mockFetch({
      '/api/leaderboard': [
        { rank: 1, name: 'Alice Smith', score: 1250, isYou: false },
        { rank: 2, name: 'Bob Johnson', score: 1100, isYou: true },
      ],
    });
    renderWithProviders(<Scores />);
    expect(screen.getByText('Global Leaderboard')).toBeInTheDocument();
    expect(await screen.findByText('Alice Smith')).toBeInTheDocument();
    expect(screen.getByText('1250 pts')).toBeInTheDocument();
    expect(screen.getByText(/\(you\)/)).toBeInTheDocument();
  });

  it('shows an empty state when there are no scores', async () => {
    mockFetch({ '/api/leaderboard': [] });
    renderWithProviders(<Scores />);
    expect(await screen.findByText(/No scores yet/)).toBeInTheDocument();
  });
});
