/**
 * What this reader may do — fetched from the server, never decided here.
 *
 * The rules about trials, locked modules and the free coaching call live in
 * `backend/app/services/access.py` and are enforced by the API (403). This
 * context only carries the answer around the UI so that a lock icon and a
 * paywall can be drawn. If you find yourself writing `if (accessSource ===
 * 'trial' && moduleIdx > 3)` in a component, stop: that rule already exists on
 * the server, and a second copy of it will drift out of step in silence.
 *
 * The types and the pure helpers live in `src/data/access.ts`.
 */
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../api/client';
import type { Entitlements } from '../data/access';
import { useAuth } from './AuthContext';

interface EntitlementsContextType {
  entitlements: Entitlements | null;
  loading: boolean;
  /** Re-read from the server — call after claiming a book code. */
  refresh: () => Promise<void>;
  /** Store an answer the server just handed back (e.g. from /claim-book). */
  apply: (next: Entitlements) => void;
}

const EntitlementsContext = createContext<EntitlementsContextType | undefined>(undefined);

export const EntitlementsProvider = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuth();
  const [entitlements, setEntitlements] = useState<Entitlements | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setEntitlements(null);
      return;
    }
    setLoading(true);
    try {
      setEntitlements(await api.get<Entitlements>('/api/auth/entitlements'));
    } catch {
      // Not knowing is not the same as being locked out: leave it null and let
      // the UI behave as it did before any of this existed. The API still says
      // no to anything the reader isn't entitled to.
      setEntitlements(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    // Fetching the server's verdict when the session changes is exactly what
    // an effect is for; the state lands once the request comes back.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  return (
    <EntitlementsContext.Provider
      value={{ entitlements, loading, refresh, apply: setEntitlements }}
    >
      {children}
    </EntitlementsContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useEntitlements = () => {
  const context = useContext(EntitlementsContext);
  if (context === undefined) {
    throw new Error('useEntitlements must be used within an EntitlementsProvider');
  }
  return context;
};
