import { create } from 'zustand';
import { User } from '../services/authService';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  setUser: (user: User | null) => void;
  updateUser: (user: Partial<User>) => void;
  setToken: (token: string) => void;
  login: (user: User, token: string) => void;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('ks_token'),
  isLoggedIn: !!localStorage.getItem('ks_token'),

  setUser: (user) => set({ user }),

  updateUser: (updated) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...updated } : (updated as User),
    })),

  setToken: (token: string) => {
    localStorage.setItem('ks_token', token);
    set({ token, isLoggedIn: true });
  },

  login: (user: User, token: string) => {
    localStorage.setItem('ks_token', token);
    set({ user, token, isLoggedIn: true });
  },

  logout: () => {
    localStorage.removeItem('ks_token');
    set({ user: null, token: null, isLoggedIn: false });
  },

  initialize: () => {
    const token = localStorage.getItem('ks_token');
    set({ token, isLoggedIn: !!token });
  },
}));
