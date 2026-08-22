import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api, clearToken, getToken, setToken } from '../api/client';

interface User {
  emailVerified?: boolean;
  id: number;
  name: string;
  email: string;
  isAdmin?: boolean;
}

interface AuthResponse {
  token: string;
  user: User;
}

/** Fields collected by the sign-up form. */
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  /**
   * How they're getting in. `bookId` is required for "amazon",
   * `bodOrderNumber` for "bod", and neither for "trial" — the API enforces it.
   */
  accessSource?: 'amazon' | 'bod' | 'trial';
  bookId?: string;
  bodOrderNumber?: string;
  /** ISO 3166-1 alpha-2 country code. */
  country: string;
  /** One of the values in AGE_RANGES (src/data/profile.ts). */
  ageRange: string;
  /** Cloudflare Turnstile proof that a browser filled the form. */
  turnstileToken?: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  user: User | null;
  userEmail: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session from the stored token on first load
  useEffect(() => {
    const restore = async () => {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        const me = await api.get<User>('/api/auth/me');
        setUser(me);
      } catch {
        clearToken();
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  const login = async (email: string, password: string) => {
    const resp = await api.post<AuthResponse>('/api/auth/login', { email, password });
    setToken(resp.token);
    setUser(resp.user);
  };

  const register = async (input: RegisterInput) => {
    const resp = await api.post<AuthResponse>('/api/auth/register', input);
    setToken(resp.token);
    setUser(resp.user);
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: user !== null,
        isAdmin: user?.isAdmin === true,
        loading,
        user,
        userEmail: user?.email ?? null,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
