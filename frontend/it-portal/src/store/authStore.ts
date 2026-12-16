import { useSyncExternalStore } from 'react';

interface ITUser {
  id: string;
  username: string;
  email?: string;
  role: string;
  roleDisplay: string;
  portal: string;
  profile: Record<string, unknown> | null;
}

interface AuthState {
  user: ITUser | null;
  token: string | null;
  isAuthenticated: boolean;
}

const getUser = (): ITUser | null => {
  try {
    const r = localStorage.getItem('umis_user');
    return r ? JSON.parse(r) : null;
  } catch { return null; }
};

let _auth: AuthState = {
  user: getUser(),
  token: localStorage.getItem('umis_token'),
  isAuthenticated: !!localStorage.getItem('umis_token'),
};

const _ls = new Set<() => void>();
const _notify = () => _ls.forEach((l) => l());

export const authStore = {
  getState: () => _auth,
  subscribe: (l: () => void) => { _ls.add(l); return () => _ls.delete(l); },
  setAuth: (user: ITUser, token: string) => {
    localStorage.setItem('umis_token', token);
    localStorage.setItem('umis_user', JSON.stringify(user));
    _auth = { user, token, isAuthenticated: true };
    _notify();
  },
  logout: () => {
    localStorage.removeItem('umis_token');
    localStorage.removeItem('umis_user');
    _auth = { user: null, token: null, isAuthenticated: false };
    _notify();
  },
};

export const useAuth = () =>
  useSyncExternalStore(authStore.subscribe, authStore.getState);
