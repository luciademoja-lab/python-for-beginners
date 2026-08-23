import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Register from './Register';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';

/**
 * The CAPTCHA is on in production, but these tests are about the form: the
 * three paths, the fields each one asks for, what reaches the API. So it's off
 * by default here and switched on only in the test that's about it.
 */
const captcha = { on: false };
vi.mock('../data/captcha', () => ({
  get TURNSTILE_SITE_KEY() {
    return captcha.on ? '0xTEST' : '';
  },
  isTurnstileEnabled: () => captcha.on,
}));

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
    captcha.on = false;
  });

  it('will not submit without the CAPTCHA when one is required', async () => {
    captcha.on = true;
    const fetchMock = mockFetch({ '/api/auth/register': { token: 'x', user: {} } });
    renderWithProviders(<Register />);
    await fillForm();
    await userEvent.click(screen.getByRole('button', { name: 'Register' }));

    // Said here rather than letting the server answer 400: the reader would
    // otherwise get "we couldn't confirm you're human" with no idea what to do.
    expect(await screen.findByText(/not a robot/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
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

  // --- The three ways in (see backend/app/services/access.py) ---

  it('asks only for what the chosen path needs', async () => {
    renderWithProviders(<Register />);
    // Amazon is the default: the printed code is the common case.
    expect(screen.getByLabelText('Book Access ID')).toBeInTheDocument();
    expect(screen.queryByLabelText('BoD order number')).not.toBeInTheDocument();

    await userEvent.click(screen.getByLabelText(/I bought it from BoD/));
    expect(screen.queryByLabelText('Book Access ID')).not.toBeInTheDocument();
    expect(screen.getByLabelText('BoD order number')).toBeInTheDocument();

    // Showing a code box to someone who hasn't bought the book is how you
    // lose them, so the trial path shows neither.
    await userEvent.click(screen.getByLabelText(/I don't have the book yet/));
    expect(screen.queryByLabelText('Book Access ID')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('BoD order number')).not.toBeInTheDocument();
  });

  it('signs someone up for the trial without any code', async () => {
    const fetchMock = mockFetch({
      '/api/auth/register': { token: 'trial-token', user: { id: 2, name: 'Sam', email: 's@e.com' } },
    });
    renderWithProviders(<Register />);
    await userEvent.click(screen.getByLabelText(/I don't have the book yet/));
    await userEvent.type(screen.getByLabelText('Full Name'), 'Sam');
    await userEvent.type(screen.getByLabelText('Email'), 's@e.com');
    await userEvent.selectOptions(screen.getByLabelText('Country'), 'IT');
    await userEvent.selectOptions(screen.getByLabelText('Age'), '25_34');
    await userEvent.type(screen.getByLabelText('Password'), 'supersecret1');
    await userEvent.type(screen.getByLabelText('Confirm Password'), 'supersecret1');
    await userEvent.click(screen.getByRole('button', { name: 'Register' }));

    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body.accessSource).toBe('trial');
    expect(body.bookId).toBe('');
    expect(body.bodOrderNumber).toBe('');
  });

  it('sends the BoD order number so the coach can match it', async () => {
    const fetchMock = mockFetch({
      '/api/auth/register': { token: 'bod-token', user: { id: 3, name: 'Kim', email: 'k@e.com' } },
    });
    renderWithProviders(<Register />);
    await userEvent.click(screen.getByLabelText(/I bought it from BoD/));
    await userEvent.type(screen.getByLabelText('Full Name'), 'Kim');
    await userEvent.type(screen.getByLabelText('Email'), 'k@e.com');
    await userEvent.type(screen.getByLabelText('BoD order number'), 'BOD-99887');
    await userEvent.selectOptions(screen.getByLabelText('Country'), 'IT');
    await userEvent.selectOptions(screen.getByLabelText('Age'), '35_49');
    await userEvent.type(screen.getByLabelText('Password'), 'supersecret1');
    await userEvent.type(screen.getByLabelText('Confirm Password'), 'supersecret1');
    await userEvent.click(screen.getByRole('button', { name: 'Register' }));

    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body.accessSource).toBe('bod');
    expect(body.bodOrderNumber).toBe('BOD-99887');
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
