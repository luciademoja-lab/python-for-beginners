import { render } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { Turnstile } from './Turnstile';
import { isTurnstileEnabled } from '../data/captcha';

/**
 * The site key is committed (see data/captcha.ts), so the widget is on by
 * default — including here. These tests pin the two behaviours that matter:
 * with a key it draws itself and fetches Cloudflare's script, and without one
 * it disappears entirely instead of rendering a broken box.
 *
 * Neither case decides anything about access. The server does that, so a
 * misconfigured widget can't wave a bot through — only inconvenience a reader.
 */
describe('Turnstile', () => {
  afterEach(() => {
    document
      .querySelectorAll('script[src*="challenges.cloudflare.com"]')
      .forEach((s) => s.remove());
    vi.resetModules();
  });

  it('is enabled, because the site key ships with the code', () => {
    expect(isTurnstileEnabled()).toBe(true);
  });

  it('renders a holder and asks for the Cloudflare script', () => {
    const { container } = render(<Turnstile onToken={vi.fn()} />);
    expect(container.querySelector('.turnstile-holder')).not.toBeNull();
    expect(document.querySelector('script[src*="challenges.cloudflare.com"]')).not.toBeNull();
  });

  it('renders nothing at all when the key is empty', async () => {
    vi.resetModules();
    vi.doMock('../data/captcha', () => ({
      TURNSTILE_SITE_KEY: '',
      isTurnstileEnabled: () => false,
    }));
    const { Turnstile: Fresh } = await import('./Turnstile');

    const { container } = render(<Fresh onToken={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
    // No key means no third-party script either — nothing is loaded from
    // Cloudflare on a page that isn't using it.
    expect(document.querySelector('script[src*="challenges.cloudflare.com"]')).toBeNull();
    vi.doUnmock('../data/captcha');
  });
});
