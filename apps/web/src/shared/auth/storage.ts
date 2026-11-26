import type { AuthUser } from '@/shared/api/types';

const TOKEN_KEY = 'medela.accessToken';
const USER_KEY = 'medela.authUser';

type AuthStorageListener = () => void;

const listeners = new Set<AuthStorageListener>();

function notifyAuthStorageListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeAuthStorage(listener: AuthStorageListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

function wipeAuthSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function readAuthSession(): { token: string | null; user: AuthUser | null } {
  const token = getAccessToken();
  const user = getStoredUser();

  if ((token && !user) || (!token && user)) {
    wipeAuthSession();
    return { token: null, user: null };
  }

  return { token, user };
}

export function setAuthSession(token: string, user: AuthUser): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  notifyAuthStorageListeners();
}

export function clearAuthSession(): void {
  wipeAuthSession();
  notifyAuthStorageListeners();
}
