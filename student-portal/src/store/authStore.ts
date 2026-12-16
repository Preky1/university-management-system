import { create } from 'zustand';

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
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

// Zustand-lite: use React context + localStorage instead of a full store lib
// (keeps deps minimal — swap for Zustand/Redux if preferred)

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
  setAuth: () => {},
  logout: () => {},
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
    _state = { ..._state, user, token, isAuthenticated: true };
    notify();
  },
  logout: () => {
    localStorage.removeItem('umis_token');
    localStorage.removeItem('umis_user');
    _state = { ..._state, user: null, token: null, isAuthenticated: false };
    notify();
  },
};

// Hook
import { useSyncExternalStore } from 'react';

export const useAuth = () =>
  useSyncExternalStore(authStore.subscribe, authStore.getState);
