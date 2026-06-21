import { render, screen } from '@testing-library/react';
import MyWork from './MyWork';
import { describe, it, expect } from 'vitest';

describe('MyWork Page', () => {
  it('renders problem description and code editor', () => {
    render(<MyWork />);
    expect(screen.getByText('Challenge: Greet the World')).toBeInTheDocument();
    expect(screen.getByText('Code Editor')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Run Code' })).toBeInTheDocument();
    expect(screen.getByText('Output Console')).toBeInTheDocument();
  });
});
