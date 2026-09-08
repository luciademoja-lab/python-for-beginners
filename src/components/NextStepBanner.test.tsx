import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { NextStepBanner } from './NextStepBanner';
import { PARTNER_SITE } from '../data/partners';

describe('NextStepBanner', () => {
  it('links out to the recommended site in a new tab, safely', () => {
    render(<NextStepBanner />);
    const link = screen.getByRole('link', { name: PARTNER_SITE.cta });
    expect(link).toHaveAttribute('href', PARTNER_SITE.url);
    expect(link).toHaveAttribute('target', '_blank');
    // noopener: the new tab must not get a handle on this one.
    // noreferrer: where our readers come from is nobody else's business.
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('says out loud that it is a friend, rather than passing as neutral', () => {
    render(<NextStepBanner />);
    // A recommendation whose connection is hidden reads as an ad the moment
    // anyone works it out.
    expect(screen.getByText(/friend/i)).toBeInTheDocument();
  });

  it('loads nothing from the other site', () => {
    // A plain link. An embed would make their analytics a processor of our
    // visitors' data, which would need saying in /privacy and asking in the
    // cookie banner.
    const { container } = render(<NextStepBanner />);
    expect(container.querySelector('iframe')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('script')).toBeNull();
  });
});
