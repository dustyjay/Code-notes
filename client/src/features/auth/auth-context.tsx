import { createContext, useContext, useEffect, useState } from 'react';
import type { PropsWithChildren } from 'react';
import {
  apiRequest,
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from '../../lib/api-client';
import type { User } from '../../lib/types';

const AuthContext = createContext<{
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
} | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getAccessToken()) {
      setLoading(false);
      return;
    }
    apiRequest('/auth/me')
      .then(setUser)
      .catch(() => {
        clearAccessToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function authenticate(path: string, body: Record<string, any>) {
    const result = await apiRequest(path, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    setAccessToken(result.token);
    const current =
      result.user ?? (await apiRequest('/auth/me').then((res) => res.user));
    setUser(current);
  }
  async function login(email: string, password: string) {
    await authenticate('/auth/login', { email, password });
  }
  async function register(name: string, email: string, password: string) {
    await authenticate('/auth/register', { name, email, password });
  }
  function logout() {
    clearAccessToken();
    setUser(null);
    window.location.assign('/login');
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
