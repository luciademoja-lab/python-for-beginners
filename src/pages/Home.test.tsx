import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Home from './Home';
import { describe, it, expect } from 'vitest';

describe('Home Page', () => {
  it('renders hero section correctly', () => {
    render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>
    );
    expect(screen.getByText('Master Python, One Line at a Time')).toBeInTheDocument();
    expect(screen.getByText('Start Learning for Free')).toBeInTheDocument();
    expect(screen.getByText('I already have an account')).toBeInTheDocument();
  });

  it('renders feature cards', () => {
    render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>
    );
    expect(screen.getByText('Interactive Code Editor')).toBeInTheDocument();
    expect(screen.getByText('Track Your Progress')).toBeInTheDocument();
    expect(screen.getByText('Real-world Projects')).toBeInTheDocument();
  });
});
