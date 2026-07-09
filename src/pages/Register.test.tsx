import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Register from './Register';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';

describe('Register Page', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders registration form with book ID', () => {
    renderWithProviders(<Register />);
    expect(screen.getByText('Create an Account')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Book Access ID')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Register' })).toBeInTheDocument();
  });

  it('shows the server error for an invalid book ID', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({ detail: 'Invalid Book Access ID. Please check your book and try again.' }),
          { status: 400 },
        ),
      ),
    );
    renderWithProviders(<Register />);
    await userEvent.type(screen.getByLabelText('Full Name'), 'Lumira');
    await userEvent.type(screen.getByLabelText('Email'), 'lumira@example.com');
    await userEvent.type(screen.getByLabelText('Book Access ID'), 'WRONG-ID');
    await userEvent.type(screen.getByLabelText('Password'), 'supersecret1');
    await userEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(await screen.findByText(/Invalid Book Access ID/)).toBeInTheDocument();
  });

  it('registers and stores the token', async () => {
    mockFetch({
      '/api/auth/register': {
        token: 'new-token',
        user: { id: 1, name: 'Lumira', email: 'lumira@example.com' },
      },
    });
    renderWithProviders(<Register />);
    await userEvent.type(screen.getByLabelText('Full Name'), 'Lumira');
    await userEvent.type(screen.getByLabelText('Email'), 'lumira@example.com');
    await userEvent.type(screen.getByLabelText('Book Access ID'), 'PYTHON-BOOK-2026');
    await userEvent.type(screen.getByLabelText('Password'), 'supersecret1');
    await userEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(localStorage.getItem('authToken')).toBe('new-token');
  });
});
