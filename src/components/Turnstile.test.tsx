import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Turnstile } from './Turnstile';
import { isTurnstileEnabled } from '../data/captcha';

/**
 * Without a site key the widget must disappear completely rather than render a
 * broken box — that's how local development and this suite run. The server is
 * what decides whether a missing token is acceptable; this component never
 * does, so there is nothing here that could accidentally wave a bot through.
 */
describe('Turnstile', () => {
  it('renders nothing when no site key is configured', () => {
    expect(isTurnstileEnabled()).toBe(false);
    const onToken = vi.fn();
    const { container } = render(<Turnstile onToken={onToken} />);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByTitle(/widget/i)).not.toBeInTheDocument();
  });

  it('never loads the Cloudflare script without a key', () => {
    render(<Turnstile onToken={vi.fn()} />);
    expect(
      document.querySelector('script[src*="challenges.cloudflare.com"]'),
    ).toBeNull();
  });
});
