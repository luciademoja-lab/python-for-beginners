import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { BookCTA } from './BookWall';
import { mockFetch, renderWithProviders } from '../test-utils';

const ME = { id: 1, name: 'Sam', email: 'sam@example.com' };

const TRIAL = {
  hasBook: false,
  accessSource: 'trial',
  isActive: true,
  maxModuleIdx: 3,
  exercisesLocked: false,
  trialEndsAt: '2026-09-06T00:00:00Z',
  trialDaysLeft: 12,
  trialExpired: false,
  canBookFreeSession: false,
  awaitingActivation: false,
};

const FULL = { ...TRIAL, hasBook: true, accessSource: 'amazon', maxModuleIdx: null };

const signedIn = () => localStorage.setItem('authToken', 'test-token');

describe('BookCTA', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('stays away from readers who already own the book', async () => {
    signedIn();
    mockFetch({ '/api/auth/entitlements': FULL, '/api/auth/me': ME });
    renderWithProviders(<BookCTA />);
    // Give the two requests a chance to land before concluding it's absent.
    await waitFor(() => expect(screen.queryByText('Full access')).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: /Get/ })).not.toBeInTheDocument();
  });

  it('offers the book to a trial reader, with the days left', async () => {
    signedIn();
    mockFetch({ '/api/auth/entitlements': TRIAL, '/api/auth/me': ME });
    renderWithProviders(<BookCTA />);
    expect(await screen.findByText('12 days left in your free trial')).toBeInTheDocument();
  });

  it('tells a BoD reader we are checking, and does not try to sell to them again', async () => {
    signedIn();
    mockFetch({
      '/api/auth/entitlements': {
        ...TRIAL,
        accessSource: 'bod',
        isActive: false,
        awaitingActivation: true,
      },
      '/api/auth/me': ME,
    });
    renderWithProviders(<BookCTA />);
    expect(await screen.findByText('Order under review')).toBeInTheDocument();
    expect(screen.queryByText(/days left/)).not.toBeInTheDocument();
  });

  it('upgrades the account in place when a book code is entered', async () => {
    signedIn();
    const fetchMock = mockFetch({
      '/api/auth/claim-book': FULL,
      '/api/auth/entitlements': TRIAL,
      '/api/auth/me': ME,
    });
    renderWithProviders(<BookCTA />);

    await userEvent.click(await screen.findByText('12 days left in your free trial'));
    await userEvent.type(screen.getByLabelText(/Already bought it/), 'PYTHON-BOOK-2026');
    await userEvent.click(screen.getByRole('button', { name: 'Unlock' }));

    // Nobody has to register twice: the account is upgraded, progress intact.
    expect(await screen.findByText("You're in 🎉")).toBeInTheDocument();
    const claim = fetchMock.mock.calls.find(([url]) => String(url).includes('/claim-book'));
    expect(JSON.parse(String(claim?.[1]?.body))).toEqual({ bookId: 'PYTHON-BOOK-2026' });
  });

  it('shows the server refusal for a code that has already been used', async () => {
    signedIn();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL | Request) => {
        const url = String(input);
        if (url.includes('/claim-book')) {
          return new Response(
            JSON.stringify({ detail: 'This Book Access ID has already been used to create an account.' }),
            { status: 409 },
          );
        }
        if (url.includes('/api/auth/entitlements')) {
          return new Response(JSON.stringify(TRIAL), { status: 200 });
        }
        return new Response(JSON.stringify(ME), { status: 200 });
      }),
    );
    renderWithProviders(<BookCTA />);

    await userEvent.click(await screen.findByText('12 days left in your free trial'));
    await userEvent.type(screen.getByLabelText(/Already bought it/), 'USED-CODE');
    await userEvent.click(screen.getByRole('button', { name: 'Unlock' }));

    expect(await screen.findByText(/already been used/)).toBeInTheDocument();
  });
});
