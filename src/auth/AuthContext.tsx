import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, setTokens, hasSession } from '../api/client';

interface User {
  id: number;
  name: string;
  email: string;
}

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx>(null as any);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasSession()) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((r) => setUser(r.data))
      .catch(() => setTokens(null, null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const r = await api.post('/auth/login', { email, password });
    setTokens(r.data.access_token, r.data.refresh_token);
    const me = await api.get('/auth/me');
    setUser(me.data);
  }

  async function register(name: string, email: string, password: string) {
    await api.post('/auth/register', { name, email, password });
    await login(email, password);
  }

  async function loginWithGoogle(idToken: string) {
    const r = await api.post('/auth/google', { id_token: idToken });
    setTokens(r.data.access_token, r.data.refresh_token);
    const me = await api.get('/auth/me');
    setUser(me.data);
  }

  function logout() {
    setTokens(null, null);
    setUser(null);
  }

  return <Ctx.Provider value={{ user, loading, login, register, loginWithGoogle, logout }}>{children}</Ctx.Provider>;
}
