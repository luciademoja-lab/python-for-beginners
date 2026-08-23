/**
 * The Turnstile site key, and the one question anyone needs to ask about it.
 *
 * In its own file rather than next to the component because eslint won't let a
 * file export both a component and a plain function (fast refresh needs one or
 * the other).
 *
 * ⚠️ The site key is public by design — it is served inside the page to every
 * visitor, and Cloudflare only accepts it from the hostnames listed on the
 * widget. The one that must stay secret is TURNSTILE_SECRET_KEY, which lives
 * only in Railway's variables and never leaves the server except on its way to
 * Cloudflare. Do not put that one in this file, or in any file.
 */

/**
 * Committed on purpose. A Vite variable only reaches the browser if it was
 * present at *build* time, so `VITE_TURNSTILE_SITE_KEY` set on Vercel does
 * nothing until the next deploy — and if it's scoped to the wrong environment,
 * or misspelled, the page silently renders no CAPTCHA and the server rejects
 * every sign-up with a 400 nobody can explain. That happened. Since the value
 * is public anyway, keeping it here removes the entire failure mode.
 *
 * ⚠️ Replace this when the Cloudflare widget is recreated. Empty means "no
 * CAPTCHA": the box isn't drawn, and the server — which decides — refuses
 * registrations unless TURNSTILE_REQUIRED is off there too.
 */
const SITE_KEY_IN_REPO = '0x4AAAAAAEZLZGBFcXwjMHWb';

/**
 * The environment variable still wins where it is set, so a preview
 * deployment or a local run can point at a different widget without a commit.
 */
export const TURNSTILE_SITE_KEY: string =
  import.meta.env.VITE_TURNSTILE_SITE_KEY || SITE_KEY_IN_REPO;

/**
 * Whether to draw the check at all. Note what this does *not* do: it never
 * decides whether a registration is allowed. Only the server does that, so a
 * missing key here can't wave anyone through.
 */
export const isTurnstileEnabled = (): boolean => TURNSTILE_SITE_KEY !== '';
