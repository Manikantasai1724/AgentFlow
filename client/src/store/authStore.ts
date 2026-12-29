import { create } from 'zustand';
import api from '../utils/api';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  initialized: boolean;
  setError: (error: string | null) => void;
  clearError: () => void;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string, role?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: false,
  error: null,
  initialized: false,

  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/login', { email, password });
      localStorage.removeItem('token');
      set({ user: response.data.user, loading: false, initialized: true });
      return { success: true };
    } catch (err: any) {
      const message = err.response?.data?.message || err.response?.data?.errors?.[0]?.message || 'Login failed';
      set({ error: message, loading: false });
      return { success: false, error: message };
    }
  },

  register: async (name, email, password, role = 'operator') => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/register', { name, email, password, role });
      localStorage.removeItem('token');
      set({ user: response.data.user, loading: false, initialized: true });
      return { success: true };
    } catch (err: any) {
      const message = err.response?.data?.message || err.response?.data?.errors?.[0]?.message || 'Registration failed';
      set({ error: message, loading: false });
      return { success: false, error: message };
    }
  },

  logout: async () => {
    await api.post('/auth/logout');
    localStorage.removeItem('token');
    set({ user: null, error: null });
  },

  checkAuth: async () => {
    if (typeof window === 'undefined' || get().loading || get().initialized) return;
    set({ loading: true });
    const legacy = localStorage.getItem('token');
    try {
      const response = await api.get('/auth/session', {
        headers: legacy ? { Authorization: 'Bearer ' + legacy } : {},
      });
      localStorage.removeItem('token');
      set({ user: response.data?.user || null });
    } catch {
      set({ user: null });
    } finally {
      set({ loading: false, initialized: true });
    }
  },
}));

export default useAuthStore;
