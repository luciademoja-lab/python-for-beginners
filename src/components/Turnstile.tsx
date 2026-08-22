/**
 * Cloudflare Turnstile — the "are you a browser?" check on the sign-up form.
 *
 * Usually invisible: most readers see a box that ticks itself and never touch
 * it. It exists because registration has to stay open (that's what a trial is),
 * so the only thing separating a reader from a script is whether a browser
 * really rendered this page.
 *
 * With no VITE_TURNSTILE_SITE_KEY this renders nothing and reports an empty
 * token — which is how local development and the test suite run. The server
 * decides whether an empty token is acceptable; this component never does.
 */
import { useEffect, useRef } from 'react';
import { TURNSTILE_SITE_KEY as SITE_KEY } from '../data/captcha';

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileApi {
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string;
      theme?: 'auto' | 'light' | 'dark';
      callback: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: () => void;
    },
  ) => string;
  remove: (widgetId: string) => void;
}

type TurnstileWindow = Window & { turnstile?: TurnstileApi };

/** Load the script once, however many widgets end up on the page. */
let scriptPromise: Promise<void> | null = null;

const loadScript = (): Promise<void> => {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load Turnstile'));
    document.head.appendChild(script);
  });
  return scriptPromise;
};

interface Props {
  /** Called with a fresh token, or '' when it expires and must be redone. */
  onToken: (token: string) => void;
}

export const Turnstile = ({ onToken }: Props) => {
  const holder = useRef<HTMLDivElement | null>(null);
  // Kept in a ref so the effect never re-runs when the parent re-renders and
  // hands over a new function — a re-render on every keystroke would otherwise
  // tear the widget down and build it again mid-form.
  const onTokenRef = useRef(onToken);
  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!SITE_KEY || !holder.current) return;

    let widgetId: string | null = null;
    let cancelled = false;
    const el = holder.current;

    loadScript()
      .then(() => {
        const api = (window as TurnstileWindow).turnstile;
        if (cancelled || !api || !el) return;
        widgetId = api.render(el, {
          sitekey: SITE_KEY,
          theme: 'dark',
          callback: (token) => onTokenRef.current(token),
          // A token is good for a few minutes. Clearing it on expiry is what
          // stops someone submitting a stale one after a long think.
          'expired-callback': () => onTokenRef.current(''),
          'error-callback': () => onTokenRef.current(''),
        });
      })
      .catch(() => {
        // Blocked by an extension, or Cloudflare unreachable. Say nothing
        // here: the server will explain in words if the token is missing.
        if (!cancelled) onTokenRef.current('');
      });

    return () => {
      cancelled = true;
      const api = (window as TurnstileWindow).turnstile;
      if (widgetId && api) api.remove(widgetId);
    };
  }, []);

  if (!SITE_KEY) return null;
  return <div className="turnstile-holder" ref={holder} />;
};
