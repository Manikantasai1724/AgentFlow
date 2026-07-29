import { create } from 'zustand';
import api from '../utils/api';

const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  loading: false,
  error: null,
  initialized: false,

  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  // Logs in an operator using email and password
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
    } catch (err) {
      const message = err.response?.data?.message || err.response?.data?.errors?.[0]?.message || 'Login failed';
      set({ error: message, loading: false });
      return { success: false, error: message };
    }
  },

  // Registers a new user account on the platform
  register: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/register', { name, email, password });
      const { token, user } = response.data;
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', token);
      }
      
      set({ token, user, loading: false });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || err.response?.data?.errors?.[0]?.message || 'Registration failed';
      set({ error: message, loading: false });
      return { success: false, error: message };
    }
  },

  // Logouts the current operator, resetting the auth state
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
    set({ token: null, user: null, error: null });
  },

  // Recovers the user session using the token saved in localStorage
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
    } catch (err) {
      console.error('Failed to restore session:', err.message);
      localStorage.removeItem('token');
      set({ token: null, user: null, loading: false, initialized: true });
    }
  },
}));

export default useAuthStore;
