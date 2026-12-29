import React, { useEffect, ReactNode } from 'react';
import { useRouter } from 'next/router';
import useAuthStore from '../../store/authStore';

interface ProtectedRouteProps {
  children: ReactNode;
}

// Router guard that wraps protected pages and redirects unauthenticated users
export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const router = useRouter();
  const { user, initialized, checkAuth } = useAuthStore();

  useEffect(() => {
    if (!initialized) {
      checkAuth();
    }
  }, [initialized, checkAuth]);

  useEffect(() => {
    if (initialized && !user) {
      router.replace('/login');
    }
  }, [initialized, user, router]);

  // Render a loading state during session check or redirect phase
  if (!initialized || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-[#090d16] text-slate-850 dark:text-slate-100 transition-colors duration-200">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold animate-pulse">Restoring operator session...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
