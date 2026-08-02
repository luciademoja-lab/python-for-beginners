import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Register from './Register';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';

/** Fill every required field with valid values. */
const fillForm = async (overrides: { password?: string; confirmPassword?: string } = {}) => {
  const password = overrides.password ?? 'supersecret1';
  const confirmPassword = overrides.confirmPassword ?? password;
  await userEvent.type(screen.getByLabelText('Full Name'), 'Lumira');
  await userEvent.type(screen.getByLabelText('Email'), 'lumira@example.com');
  await userEvent.type(screen.getByLabelText('Book Access ID'), 'PYTHON-BOOK-2026');
  await userEvent.selectOptions(screen.getByLabelText('Country'), 'IT');
  await userEvent.selectOptions(screen.getByLabelText('Age'), '25_34');
  await userEvent.type(screen.getByLabelText('Password'), password);
  await userEvent.type(screen.getByLabelText('Confirm Password'), confirmPassword);
};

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
    expect(screen.getByLabelText('Country')).toBeInTheDocument();
    expect(screen.getByLabelText('Age')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm Password')).toBeInTheDocument();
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
    await fillForm();
    await userEvent.clear(screen.getByLabelText('Book Access ID'));
    await userEvent.type(screen.getByLabelText('Book Access ID'), 'WRONG-ID');
    await userEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(await screen.findByText(/Invalid Book Access ID/)).toBeInTheDocument();
  });

  it('registers and stores the token', async () => {
    const fetchMock = mockFetch({
      '/api/auth/register': {
        token: 'new-token',
        user: { id: 1, name: 'Lumira', email: 'lumira@example.com' },
      },
    });
    renderWithProviders(<Register />);
    await fillForm();
    await userEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(localStorage.getItem('authToken')).toBe('new-token');

    // The new profile fields must actually reach the API.
    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body.country).toBe('IT');
    expect(body.ageRange).toBe('25_34');
  });

  it('refuses to submit when the two passwords differ', async () => {
    const fetchMock = mockFetch({ '/api/auth/register': { token: 'nope', user: {} } });
    renderWithProviders(<Register />);
    await fillForm({ password: 'supersecret1', confirmPassword: 'supersecret2' });
    await userEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(await screen.findByText('The two passwords do not match.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reveals the password when the toggle is pressed', async () => {
    renderWithProviders(<Register />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    await userEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveAttribute('type', 'password');
  });
});
