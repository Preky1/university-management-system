import { useSyncExternalStore } from 'react';

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  roleDisplay: string;
  portal: string;
  profile: Record<string, unknown> | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

const getInitialUser = (): User | null => {
  try {
    const raw = localStorage.getItem('umis_user');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};

let _state: AuthState = {
  user: getInitialUser(),
  token: localStorage.getItem('umis_token'),
  isAuthenticated: !!localStorage.getItem('umis_token'),
};

type Listener = () => void;
const listeners = new Set<Listener>();
const notify = () => listeners.forEach((l) => l());

export const authStore = {
  getState: () => _state,
  subscribe: (listener: Listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  setAuth: (user: User, token: string) => {
    localStorage.setItem('umis_token', token);
    localStorage.setItem('umis_user', JSON.stringify(user));
    _state = { user, token, isAuthenticated: true };
    notify();
  },
  logout: () => {
    localStorage.removeItem('umis_token');
    localStorage.removeItem('umis_user');
    _state = { user: null, token: null, isAuthenticated: false };
    notify();
  },
};

export const useAuth = () =>
  useSyncExternalStore(authStore.subscribe, authStore.getState);
