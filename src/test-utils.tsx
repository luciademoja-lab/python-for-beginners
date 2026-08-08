import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from './context/AuthContext';
import { EntitlementsProvider } from './context/EntitlementsContext';

/** Render with the app's providers (router + auth + entitlements). */
export const renderWithProviders = (ui: ReactNode) =>
  render(
    <BrowserRouter>
      <AuthProvider>
        <EntitlementsProvider>{ui}</EntitlementsProvider>
      </AuthProvider>
    </BrowserRouter>,
  );

type Routes = Record<string, unknown>;

/**
 * Stub global fetch: path prefix -> JSON payload. Unmatched paths get 404.
 *
 * Typed as `typeof fetch` so the recorded calls keep fetch's real signature and
 * tests can assert on the request body via `fetchMock.mock.calls[0][1]?.body`.
 */
export const mockFetch = (routes: Routes) => {
  const fn = vi.fn<typeof fetch>(async (input) => {
    const url = String(input);
    for (const [path, payload] of Object.entries(routes)) {
      if (url.includes(path)) {
        return new Response(JSON.stringify(payload), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }
    return new Response(JSON.stringify({ detail: 'Not found' }), { status: 404 });
  });
  vi.stubGlobal('fetch', fn);
  return fn;
};
