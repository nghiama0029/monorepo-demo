import axios, { AxiosInstance } from 'axios';
import { useAuthStore } from '../store/useAuthStore';

// Main API Axios Instance Creator
export function createAxiosInstance(baseURL: string): AxiosInstance {
  const instance = axios.create({
    baseURL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor to dynamically inject token
  instance.interceptors.request.use(
    config => {
      const token = useAuthStore.getState().token;
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    error => Promise.reject(error)
  );

  // Response interceptor to handle dynamic errors (e.g. Session Expired 1027)
  instance.interceptors.response.use(
    response => response,
    async error => {
      if (
        error.response?.status === 401 ||
        error.response?.data?.code === 1027
      ) {
        // Handle Session Expired
        useAuthStore.getState().clearSession();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('app:session-expired'));
        }
      }
      return Promise.reject(error);
    }
  );

  return instance;
}
