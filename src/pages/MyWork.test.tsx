import { screen } from '@testing-library/react';
import MyWork from './MyWork';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';

import userEvent from '@testing-library/user-event';

const MODULES = [
  {
    moduleTitle: 'Module 1: Your First Program',
    moduleDesc: 'Chapter 3',
    exercises: [
      {
        title: 'Hello, World!',
        description: 'Print Hello, World!',
        starterCode: '# Write your code below\n',
        hint: "Type: print('Hello, World!')",
        testCode: '',
      },
    ],
  },
  {
    moduleTitle: 'Module 2: Loops',
    moduleDesc: 'Chapter 8',
    exercises: [
      {
        title: 'Count to ten',
        description: 'Use a for loop',
        starterCode: '# here\n',
        hint: 'range(1, 11)',
        testCode: '',
      },
    ],
  },
];

const ME = { id: 1, name: 'Sam', email: 'sam@example.com' };

/** A trial reader: modules 0 only, in this two-module fixture. */
const TRIAL = {
  hasBook: false,
  accessSource: 'trial',
  isActive: true,
  maxModuleIdx: 0,
  exercisesLocked: false,
  trialEndsAt: '2026-09-06T00:00:00Z',
  trialDaysLeft: 12,
  trialExpired: false,
  canBookFreeSession: false,
  awaitingActivation: false,
};

const PROGRESS = {
  unlockedModuleIdx: 0,
  unlockedExerciseIdx: 0,
  totalPoints: 0,
  completions: [],
};

describe('MyWork Page', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('loads exercises from the API and renders the editor', async () => {
    mockFetch({ '/api/exercises': MODULES, '/api/progress': PROGRESS });
    renderWithProviders(<MyWork />);
    expect(await screen.findByText('Code Editor')).toBeInTheDocument();
    expect(screen.getAllByText('Hello, World!').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Run Code' })).toBeInTheDocument();
    expect(screen.getByText('Output Console')).toBeInTheDocument();
  });

  it('shows an error message when the API is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('network down'); }));
    renderWithProviders(<MyWork />);
    expect(await screen.findByText(/Could not load your exercises/)).toBeInTheDocument();
  });

  // --- The trial wall ---

  it('leaves the whole course visible to a trial reader, tagged as the book’s', async () => {
    localStorage.setItem('authToken', 'test-token');
    mockFetch({
      '/api/exercises': MODULES,
      '/api/progress': PROGRESS,
      '/api/auth/entitlements': TRIAL,
      '/api/auth/me': ME,
    });
    renderWithProviders(<MyWork />);

    // Hiding the locked modules would make the trial look like a one-module
    // course, which is exactly the impression that stops someone buying.
    expect(await screen.findByText('Module 2: Loops')).toBeInTheDocument();
    // The tag appears once entitlements land, a beat after the module list.
    expect(await screen.findByText('📕 book')).toBeInTheDocument();
    expect(screen.getByText('12 days left in your free trial')).toBeInTheDocument();
  });

  it('explains itself when a book-only exercise is clicked', async () => {
    localStorage.setItem('authToken', 'test-token');
    mockFetch({
      '/api/exercises': MODULES,
      '/api/progress': PROGRESS,
      '/api/auth/entitlements': TRIAL,
      '/api/auth/me': ME,
    });
    renderWithProviders(<MyWork />);

    await userEvent.click(await screen.findByText('Count to ten'));
    expect(await screen.findByRole('dialog')).toHaveTextContent('comes with the book');
    // And there's a way through it for someone who already bought the book.
    expect(screen.getByLabelText(/Already bought it/)).toBeInTheDocument();
  });

  it('replaces the editor with a way back in once the trial has expired', async () => {
    localStorage.setItem('authToken', 'test-token');
    mockFetch({
      '/api/exercises': MODULES,
      '/api/progress': PROGRESS,
      '/api/auth/entitlements': {
        ...TRIAL,
        maxModuleIdx: -1,
        exercisesLocked: true,
        trialExpired: true,
        trialDaysLeft: 0,
      },
      '/api/auth/me': ME,
    });
    renderWithProviders(<MyWork />);

    expect(await screen.findByText('Your free trial has ended')).toBeInTheDocument();
    expect(screen.queryByText('Code Editor')).not.toBeInTheDocument();
  });
});
