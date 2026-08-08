import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, afterEach, vi } from 'vitest';
import AdminUsers from './AdminUsers';
import { mockFetch, renderWithProviders } from '../test-utils';

const WAITING = {
  id: 7,
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  accessSource: 'bod',
  isActive: false,
  bodOrderNumber: 'BOD-4412',
  emailVerified: true,
  country: 'IT',
  joinedAt: '2026-08-01T09:00:00Z',
  trialEndsAt: '2026-08-31T09:00:00Z',
  sessionsCount: 0,
  totalPoints: 40,
};

const TRIAL_USER = {
  ...WAITING,
  id: 8,
  name: 'Sam Trial',
  email: 'sam@example.com',
  accessSource: 'trial',
  isActive: true,
  bodOrderNumber: null,
};

describe('AdminUsers', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('puts the BoD readers who are waiting on us in front of everything', async () => {
    mockFetch({ '/api/admin/users': [WAITING, TRIAL_USER] });
    renderWithProviders(<AdminUsers />);

    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText(/waiting for you to check an order number/)).toBeInTheDocument();
    // The order number has to be on screen — without it she can't match the
    // person to the order.
    expect(screen.getByText('order BOD-4412')).toBeInTheDocument();
  });

  it('activates an account and keeps the row in step with the answer', async () => {
    const fetchMock = mockFetch({
      '/api/admin/users/7/active': { ...WAITING, isActive: true },
      '/api/admin/users': [WAITING],
    });
    renderWithProviders(<AdminUsers />);

    await userEvent.click(await screen.findByRole('button', { name: 'Activate' }));

    expect(await screen.findByRole('button', { name: 'Deactivate' })).toBeInTheDocument();
    const call = fetchMock.mock.calls.find(([url]) => String(url).includes('/active'));
    expect(JSON.parse(String(call?.[1]?.body))).toEqual({ isActive: true });
  });

  it('finds someone by order number', async () => {
    mockFetch({ '/api/admin/users': [WAITING, TRIAL_USER] });
    renderWithProviders(<AdminUsers />);

    await userEvent.type(await screen.findByLabelText('Search learners'), 'BOD-4412');
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.queryByText('Sam Trial')).not.toBeInTheDocument();
  });

  it('says so when the list will not load, without taking the page down', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ detail: 'nope' }), { status: 500 })),
    );
    renderWithProviders(<AdminUsers />);
    expect(await screen.findByText('Could not load the user list.')).toBeInTheDocument();
  });
});
