import { render, screen } from '@testing-library/react';
import Scores from './Scores';
import { describe, it, expect } from 'vitest';

describe('Scores Page', () => {
  it('renders global leaderboard with mock data', () => {
    render(<Scores />);
    expect(screen.getByText('Global Leaderboard')).toBeInTheDocument();
    expect(screen.getByText('Rank')).toBeInTheDocument();
    expect(screen.getByText('Alice Smith')).toBeInTheDocument();
    expect(screen.getByText('1250 pts')).toBeInTheDocument();
  });
});
