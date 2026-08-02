import { create } from 'zustand';
import api from '../utils/api';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  initialized: boolean;
  setError: (error: string | null) => void;
  clearError: () => void;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string, role?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  loading: false,
  error: null,
  initialized: false,

  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data;
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', token);
      }
      
      set({ token, user, loading: false });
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
      const { token, user } = response.data;
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', token);
      }
      
      set({ token, user, loading: false });
      return { success: true };
    } catch (err: any) {
      const message = err.response?.data?.message || err.response?.data?.errors?.[0]?.message || 'Registration failed';
      set({ error: message, loading: false });
      return { success: false, error: message };
    }
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
    set({ token: null, user: null, error: null });
  },

  checkAuth: async () => {
    if (typeof window === 'undefined') return;
    
    const token = localStorage.getItem('token');
    if (!token) {
      set({ initialized: true, user: null, token: null });
      return;
    }

    set({ loading: true, token });
    try {
      const response = await api.get('/auth/me');
      set({ user: response.data.user, loading: false, initialized: true });
    } catch (err: any) {
      console.error('Failed to restore session:', err?.message || err);
      localStorage.removeItem('token');
      set({ token: null, user: null, loading: false, initialized: true });
    }
  },
}));

export default useAuthStore;
