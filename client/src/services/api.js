import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'pm_auth_token';
const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export const api = axios.create({
  baseURL: API_ORIGIN ? `${API_ORIGIN}/api/v1` : '/api/v1',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401 && localStorage.getItem(TOKEN_STORAGE_KEY)) {
      const reqUrl = error?.config?.url || '';
      if (!reqUrl.includes('/auth/login') && !reqUrl.includes('/auth/change-password')) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        window.dispatchEvent(new CustomEvent('pm:unauthorized'));
      }
    }
    const isTimeout =
      error?.code === 'ECONNABORTED' || /timeout/i.test(error?.message || '');
    const message =
      error?.response?.data?.message ||
      (isTimeout
        ? 'The server took too long to respond (it may be waking up). Please try again in a moment.'
        : error?.message) ||
      'Unable to connect to Patel Matrimony servers.';
    return Promise.reject(new Error(message));
  }
);
