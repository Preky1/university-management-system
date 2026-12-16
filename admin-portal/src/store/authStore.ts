import { useSyncExternalStore } from 'react';
interface User { id: string; username: string; email: string; role: string; roleDisplay: string; portal: string; profile: Record<string, unknown> | null; }
interface AuthState { user: User | null; token: string | null; isAuthenticated: boolean; }
const getInit = (): User | null => { try { const r = localStorage.getItem('umis_user'); return r ? JSON.parse(r) : null; } catch { return null; } };
let _s: AuthState = { user: getInit(), token: localStorage.getItem('umis_token'), isAuthenticated: !!localStorage.getItem('umis_token') };
const ls = new Set<() => void>();
const notify = () => ls.forEach((l) => l());
export const authStore = {
  getState: () => _s,
  subscribe: (l: () => void) => { ls.add(l); return () => ls.delete(l); },
  setAuth: (user: User, token: string) => { localStorage.setItem('umis_token', token); localStorage.setItem('umis_user', JSON.stringify(user)); _s = { user, token, isAuthenticated: true }; notify(); },
  logout: () => { localStorage.removeItem('umis_token'); localStorage.removeItem('umis_user'); _s = { user: null, token: null, isAuthenticated: false }; notify(); },
};
export const useAuth = () => useSyncExternalStore(authStore.subscribe, authStore.getState);
