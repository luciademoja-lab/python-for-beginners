import { screen } from '@testing-library/react';
import Navbar from './Navbar';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { renderWithProviders } from '../test-utils';

describe('Navbar', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders branding and auth buttons when logged out', () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByText('Python for Beginners')).toBeInTheDocument();
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
    // Protected links stay hidden until login
    expect(screen.queryByText('My Work')).not.toBeInTheDocument();
  });
});
