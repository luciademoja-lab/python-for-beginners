import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';
import Profile from './Profile';
import Scores from './Scores';

const PROFILE = {
  id: 7,
  name: 'Ada',
  email: 'ada@example.com',
  country: 'IT',
  ageRange: '25_34',
  githubUsername: null,
  bio: null,
  totalPoints: 45,
  exercisesCompleted: 3,
  joinedAt: '2026-07-01T10:00:00Z',
  isPublic: false,
  showCountry: false,
  showGithub: false,
  showJoinedAt: false,
  showBio: false,
};

describe('Profile page', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('shows your own details and starts fully private', async () => {
    mockFetch({ '/api/profile/me': PROFILE });
    renderWithProviders(<Profile />);

    expect(await screen.findByText('Ada')).toBeInTheDocument();
    expect(screen.getByText('45')).toBeInTheDocument();
    expect(screen.getByLabelText(/Make my profile public/)).not.toBeChecked();
  });

  it('says plainly that email and age are never shared', async () => {
    mockFetch({ '/api/profile/me': PROFILE });
    renderWithProviders(<Profile />);
    expect(await screen.findByText(/never/)).toBeInTheDocument();
  });

  it('sends only the switch you changed', async () => {
    const fetchMock = mockFetch({ '/api/profile/me': PROFILE });
    renderWithProviders(<Profile />);
    await screen.findByText('Ada');

    await userEvent.click(screen.getByLabelText(/Make my profile public/));

    await waitFor(() => {
      const put = fetchMock.mock.calls.find((call) => call[1]?.method === 'PUT');
      expect(put).toBeDefined();
      // A partial update must not carry the other switches along.
      expect(JSON.parse(String(put?.[1]?.body))).toEqual({ isPublic: true });
    });
  });
});

describe('Leaderboard links', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('links only the learners who made their profile public', async () => {
    mockFetch({
      '/api/leaderboard': [
        { rank: 1, name: 'Public Reader', score: 90, isYou: false, userId: 3 },
        { rank: 2, name: 'Private Reader', score: 80, isYou: false, userId: null },
      ],
    });
    renderWithProviders(<Scores />);

    const publicName = await screen.findByText('Public Reader');
    expect(publicName.closest('a')).toHaveAttribute('href', '/u/3');

    // Still on the board, just not clickable.
    const privateName = screen.getByText('Private Reader');
    expect(privateName.closest('a')).toBeNull();
  });
});
