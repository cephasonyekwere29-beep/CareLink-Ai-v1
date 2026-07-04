// ✅ useContext removed from import — it belongs in useAuth.ts
import { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { registerAuthHandlers, setAccessToken } from '../api/client.js';
import type { User } from '../types/auth.types.js';
import * as authApi from '../api/auth.api.js';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  register: (data: {
    email: string; password: string; firstName: string; lastName: string; role: string;
  }) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    registerAuthHandlers({
      refreshed: (token: string) => setAccessToken(token),
      failed: () => { setAccessToken(null); setUser(null); }
    });

    authApi.refreshRequest()
      .then(async (res) => {
        setAccessToken(res.data.accessToken);
        const { data: me } = await authApi.meRequest();
        setUser(me.user);
      })
      .catch(() => { /* no refresh cookie — stay logged out */ })
      .finally(() => setIsLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const res = await authApi.loginRequest(email, password);
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data.user;
  }

  async function logout() {
    await authApi.logoutRequest();
    setAccessToken(null);
    setUser(null);
  }

  async function register(data: Parameters<typeof authApi.registerRequest>[0]) {
    await authApi.registerRequest(data);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}