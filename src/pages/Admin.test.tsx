import { screen } from '@testing-library/react';
import Admin from './Admin';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';

const STATS = {
  totalUsers: 12,
  newUsers: { day: 1, week: 3, month: 8, year: 12 },
  bookings: { day: 0, week: 2, month: 5, year: 9 },
  upcomingBookings: 2,
  paidSessions: 3,
  revenueEur: 119.97,
  uniqueLogins: { day: 4, week: 7, month: 10, year: 12 },
};

const SESSIONS = [
  {
    id: 1,
    date: '2026-08-17',
    time: '10:00',
    timezone: 'Europe/Rome',
    userName: 'Ada Lovelace',
    userEmail: 'ada@example.com',
    isFree: true,
    status: 'booked',
    topic: 'Loops and lists confuse me',
    isProjectHelp: true,
    repoUrl: 'https://github.com/ada/first-project',
    zoomJoinUrl: 'https://zoom.us/j/123',
    startsAtUtc: '2026-08-17T08:00:00Z',
  },
];

describe('Admin back office', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('shows KPIs, activity table and bookings', async () => {
    mockFetch({ '/api/admin/stats': STATS, '/api/admin/sessions': SESSIONS });
    renderWithProviders(<Admin />);

    expect(await screen.findByText('Registered learners')).toBeInTheDocument();
    expect(screen.getByText('+8 this month')).toBeInTheDocument();
    expect(screen.getByText('€119.97')).toBeInTheDocument();
    expect(screen.getByText('Unique logins')).toBeInTheDocument();
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText(/Loops and lists confuse me/)).toBeInTheDocument();
  });

  it('shows an error when the API refuses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ detail: 'Admins only' }), { status: 403 })),
    );
    renderWithProviders(<Admin />);
    expect(await screen.findByText(/Could not load the back office/)).toBeInTheDocument();
  });
});
