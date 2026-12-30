import axios, { AxiosResponse, AxiosError } from 'axios';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface ApiError {
  message?: string;
  errors?: { field?: string; message: string }[];
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiError>(error)) return fallback;
  const data = error.response?.data;
  return data?.message || data?.errors?.[0]?.message || fallback;
}

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'X-AgentFlow-Session': 'cookie',
    'Content-Type': 'application/json',
  },
});

// Response interceptor: Clear session on unauthorized (401) errors
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response && error.response.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        const path = window.location.pathname;
        if (error.config?.url !== '/auth/session' && path !== '/login' && path !== '/register' && path !== '/') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
