import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, afterEach, vi } from 'vitest';
import Messages from './Messages';
import { mockFetch, renderWithProviders } from '../test-utils';

const THREAD = [
  {
    id: 1,
    fromAdmin: false,
    body: 'I am stuck on the loops module.',
    readAt: '2026-08-05T10:00:00Z',
    createdAt: '2026-08-05T09:00:00Z',
  },
  {
    id: 2,
    fromAdmin: true,
    body: "Let's look at it together in your free session.",
    readAt: null,
    createdAt: '2026-08-05T11:00:00Z',
  },
];

describe('Messages', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('shows the conversation with who said what', async () => {
    mockFetch({ '/api/messages': THREAD });
    renderWithProviders(<Messages />);

    expect(await screen.findByText('I am stuck on the loops module.')).toBeInTheDocument();
    expect(screen.getByText(/look at it together/)).toBeInTheDocument();
    expect(screen.getByText('Your coach')).toBeInTheDocument();
    expect(screen.getByText('You')).toBeInTheDocument();
  });

  it('invites a first message instead of showing an empty box', async () => {
    mockFetch({ '/api/messages': [] });
    renderWithProviders(<Messages />);
    expect(await screen.findByText(/No messages yet/)).toBeInTheDocument();
  });

  it('sends without naming a recipient — there is only one', async () => {
    const fetchMock = mockFetch({ '/api/messages': THREAD });
    renderWithProviders(<Messages />);

    await userEvent.type(await screen.findByLabelText('Your message'), 'Thank you!');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));

    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST');
    expect(String(post?.[0])).toContain('/api/messages');
    // Readers cannot write to each other, and the request has no way to say
    // otherwise: the thread is the sender's, taken from the token.
    expect(JSON.parse(String(post?.[1]?.body))).toEqual({ body: 'Thank you!' });
  });

  it('will not send an empty message', async () => {
    mockFetch({ '/api/messages': [] });
    renderWithProviders(<Messages />);
    expect(await screen.findByRole('button', { name: 'Send' })).toBeDisabled();
  });
});
