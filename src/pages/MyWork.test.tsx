import { screen } from '@testing-library/react';
import MyWork from './MyWork';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFetch, renderWithProviders } from '../test-utils';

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
];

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
});
