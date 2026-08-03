import { screen } from '@testing-library/react';
import Header from './organisms/Header/Header';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { renderWithProviders } from '../test-utils';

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
    expect(screen.getByText('Redeem your Book ID')).toBeInTheDocument();
  });
});
