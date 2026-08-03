import { screen } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';
import Certificate from './Certificate';

describe('Certificate page', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('refuses to award a certificate for unfinished work', async () => {
    mockFetch({
      '/api/progress/certificate': {
        earned: false,
        name: 'Ada',
        totalExercises: 97,
        completedExercises: 40,
        totalPoints: 600,
        completedAt: null,
      },
    });
    renderWithProviders(<Certificate />);

    expect(await screen.findByText(/Not yet/)).toBeInTheDocument();
    expect(screen.getByText(/57 to go/)).toBeInTheDocument();
    // The reader's name must not appear on anything resembling a certificate.
    expect(screen.queryByText('Certificate of Completion')).not.toBeInTheDocument();
  });

  it('shows the certificate once everything is done', async () => {
    mockFetch({
      '/api/progress/certificate': {
        earned: true,
        name: 'Ada Lovelace',
        totalExercises: 97,
        completedExercises: 97,
        totalPoints: 1455,
        completedAt: '2026-08-01T12:00:00Z',
      },
    });
    renderWithProviders(<Certificate />);

    expect(await screen.findByText('Certificate of Completion')).toBeInTheDocument();
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('1455')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Print or save as PDF/ })).toBeInTheDocument();
  });
});
