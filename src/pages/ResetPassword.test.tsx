import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ResetPassword from './ResetPassword';
import { mockFetch } from '../test-utils';

/** ResetPassword reads ?token= from the URL, so it needs a router with a real
 *  entry rather than the plain BrowserRouter used by renderWithProviders. */
const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <AuthProvider>
        <Routes>
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/login" element={<p>Login page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

describe('ResetPassword Page', () => {
  beforeEach(() => {
    mockFetch({});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('explains the problem when the link has no token', () => {
    renderAt('/reset-password');
    expect(screen.getByText('Link not valid')).toBeInTheDocument();
    expect(screen.queryByLabelText('New Password')).not.toBeInTheDocument();
  });

  it('shows the form when a token is present', () => {
    renderAt('/reset-password?token=abc123');
    expect(screen.getByText('Choose a new password')).toBeInTheDocument();
    expect(screen.getByLabelText('New Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm New Password')).toBeInTheDocument();
  });

  it('refuses to submit when the two passwords differ', async () => {
    const fetchMock = mockFetch({ '/api/auth/reset-password': { message: 'ok' } });
    renderAt('/reset-password?token=abc123');
    await userEvent.type(screen.getByLabelText('New Password'), 'brandnewpass1');
    await userEvent.type(screen.getByLabelText('Confirm New Password'), 'somethingelse1');
    await userEvent.click(screen.getByRole('button', { name: 'Reset password' }));
    expect(await screen.findByText('The two passwords do not match.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects a password shorter than 8 characters', async () => {
    const fetchMock = mockFetch({ '/api/auth/reset-password': { message: 'ok' } });
    renderAt('/reset-password?token=abc123');
    await userEvent.type(screen.getByLabelText('New Password'), 'short1');
    await userEvent.type(screen.getByLabelText('Confirm New Password'), 'short1');
    await userEvent.click(screen.getByRole('button', { name: 'Reset password' }));
    expect(await screen.findByText(/at least 8 characters/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends the token and the new password, then confirms', async () => {
    const fetchMock = mockFetch({
      '/api/auth/reset-password': { message: 'Password updated. You can now log in.' },
    });
    renderAt('/reset-password?token=abc123');
    await userEvent.type(screen.getByLabelText('New Password'), 'brandnewpass1');
    await userEvent.type(screen.getByLabelText('Confirm New Password'), 'brandnewpass1');
    await userEvent.click(screen.getByRole('button', { name: 'Reset password' }));

    expect(await screen.findByText(/Password updated/)).toBeInTheDocument();
    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body.token).toBe('abc123');
    expect(body.newPassword).toBe('brandnewpass1');
  });

  it('shows the server error when the token has expired', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ detail: 'Invalid or expired reset link.' }), { status: 400 }),
      ),
    );
    renderAt('/reset-password?token=stale');
    await userEvent.type(screen.getByLabelText('New Password'), 'brandnewpass1');
    await userEvent.type(screen.getByLabelText('Confirm New Password'), 'brandnewpass1');
    await userEvent.click(screen.getByRole('button', { name: 'Reset password' }));
    expect(await screen.findByText('Invalid or expired reset link.')).toBeInTheDocument();
  });
});
