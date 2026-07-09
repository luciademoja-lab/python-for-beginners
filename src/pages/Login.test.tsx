import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Login from './Login';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';

describe('Login Page', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders login form', () => {
    renderWithProviders(<Login />);
    expect(screen.getByText('Welcome Back')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
  });

  it('stores the token after a successful login', async () => {
    mockFetch({
      '/api/auth/login': {
        token: 'test-token',
        user: { id: 1, name: 'Lumira', email: 'lumira@example.com' },
      },
    });
    renderWithProviders(<Login />);
    await userEvent.type(screen.getByLabelText('Email'), 'lumira@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'supersecret1');
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));
    expect(localStorage.getItem('authToken')).toBe('test-token');
  });

  it('shows an error on invalid credentials', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ detail: 'Invalid email or password.' }), { status: 401 }),
      ),
    );
    renderWithProviders(<Login />);
    await userEvent.type(screen.getByLabelText('Email'), 'x@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrongpassword');
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));
    expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument();
  });
});
