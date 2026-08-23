import { screen } from '@testing-library/react';
import Header from './organisms/Header/Header';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';

/**
 * Tests the header that the app actually renders (MainLayout mounts Header).
 * This file used to test src/components/Navbar.tsx, which nothing imports —
 * so the real navigation had no coverage at all.
 */
describe('Header', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders branding and auth buttons when logged out', () => {
    renderWithProviders(<Header />);
    expect(screen.getByText('Python for Beginners')).toBeInTheDocument();
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
    // Protected links stay hidden until login
    expect(screen.queryByText('My Work')).not.toBeInTheDocument();
    expect(screen.queryByText('📊 Back office')).not.toBeInTheDocument();
  });

  it('gives signed-out visitors somewhere to go', () => {
    renderWithProviders(<Header />);
    // An empty nav bar left visitors with nothing to explore.
    expect(screen.getByText('The book')).toBeInTheDocument();
    // /register, not /redeem: that page emailed a code to any address typed
    // into it and was used to mail strangers, so it no longer exists.
    const start = screen.getByText('Start free');
    expect(start).toBeInTheDocument();
    expect(start.closest('a')).toHaveAttribute('href', '/register');
  });

  it('gives a signed-in reader an envelope with the unread count', async () => {
    localStorage.setItem('authToken', 'test-token');
    mockFetch({
      '/api/messages/unread': { unread: 2 },
      '/api/auth/me': { id: 1, name: 'Sam', email: 'sam@example.com' },
    });
    renderWithProviders(<Header />);

    const inbox = await screen.findByLabelText('Messages, 2 unread');
    expect(inbox).toHaveAttribute('href', '/messages');
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('sends the coach to the back office instead, same envelope', async () => {
    localStorage.setItem('authToken', 'test-token');
    mockFetch({
      '/api/messages/unread': { unread: 0 },
      '/api/auth/me': { id: 1, name: 'Lumira', email: 'coach@example.com', isAdmin: true },
    });
    renderWithProviders(<Header />);

    const inbox = await screen.findByLabelText('Messages');
    expect(inbox).toHaveAttribute('href', '/admin#messages');
  });
});
