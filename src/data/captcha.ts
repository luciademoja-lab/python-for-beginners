/**
 * The Turnstile site key, and the one question anyone needs to ask about it.
 *
 * In its own file rather than next to the component because eslint won't let a
 * file export both a component and a plain function (fast refresh needs one or
 * the other).
 *
 * ⚠️ The site key is public by design — it's in the page source. The one that
 * must stay secret is TURNSTILE_SECRET_KEY, which lives only on Railway and
 * only ever leaves the server on its way to Cloudflare.
 */
export const TURNSTILE_SITE_KEY: string = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';

/**
 * Whether to draw the check at all. Note what this does *not* do: it never
 * decides whether a registration is allowed. Only the server does that, so a
 * missing key here can't wave anyone through.
 */
export const isTurnstileEnabled = (): boolean => TURNSTILE_SITE_KEY !== '';
