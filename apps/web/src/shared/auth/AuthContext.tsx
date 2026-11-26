import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { loginRequest, type LoginPayload } from '@/features/auth/api';
import type { AuthUser } from '@/shared/api/types';
import {
  clearAuthSession,
  getAccessToken,
  readAuthSession,
  setAuthSession,
  subscribeAuthStorage,
} from '@/shared/auth/storage';

type AuthContextValue = {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  logout: () => void;
  updateUser: (user: AuthUser) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [{ token, user }, setSession] = useState(() => readAuthSession());

  useEffect(() => {
    return subscribeAuthStorage(() => {
      setSession(readAuthSession());
    });
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const response = await loginRequest(payload);
    setAuthSession(response.accessToken, response.user);
    return response.user;
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
  }, []);

  const updateUser = useCallback((nextUser: AuthUser) => {
    const currentToken = getAccessToken();
    if (!currentToken) {
      return;
    }
    setAuthSession(currentToken, nextUser);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      updateUser,
    }),
    [token, user, login, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
