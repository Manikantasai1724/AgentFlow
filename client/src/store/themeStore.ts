import { create } from 'zustand';
import { ThemeMode } from '@/types';

interface ThemeState {
  theme: ThemeMode;
  initTheme: () => void;
  toggleTheme: () => void;
  setTheme: (newTheme: ThemeMode) => void;
}

const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'light',
  
  initTheme: () => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme') as ThemeMode | null;
      let initialTheme: ThemeMode = 'light';
      
      if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        initialTheme = 'dark';
        document.documentElement.classList.add('dark');
      } else {
        initialTheme = 'light';
        document.documentElement.classList.remove('dark');
      }
      
      set({ theme: initialTheme });
    }
  },

  toggleTheme: () => {
    const currentTheme = get().theme;
    const nextTheme: ThemeMode = currentTheme === 'light' ? 'dark' : 'light';
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', nextTheme);
      if (nextTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
    
    set({ theme: nextTheme });
  },

  setTheme: (newTheme: ThemeMode) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', newTheme);
      if (newTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
    set({ theme: newTheme });
  }
}));

export default useThemeStore;
