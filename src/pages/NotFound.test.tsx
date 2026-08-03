import { render, screen } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import NotFound from './NotFound';
import Home from './Home';
import { mockFetch } from '../test-utils';

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

describe('NotFound', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('catches an unknown URL instead of rendering nothing', async () => {
    mockFetch({});
    renderAt('/this-page-does-not-exist');
    expect(await screen.findByText("This page doesn't exist")).toBeInTheDocument();
    expect(screen.getByText('Back to the home page')).toBeInTheDocument();
  });

  it('does not swallow real routes', async () => {
    mockFetch({ '/api/reviews': { reviews: [], averageRating: null, total: 0 } });
    renderAt('/');
    expect(await screen.findByText('Master Python, One Line at a Time')).toBeInTheDocument();
    expect(screen.queryByText("This page doesn't exist")).not.toBeInTheDocument();
  });
});
