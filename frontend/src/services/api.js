import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const publicApi = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

publicApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('np_user_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const adminApi = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('np_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function resolveMediaUrl(url) {
  if (!url) return '/images/covers/default.svg';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/images/')) {
    return url;
  }
  // Uploaded images served at /uploads/... from backend
  if (url.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_URL || '';
    if (apiBase.startsWith('http')) {
      return `${apiBase.replace(/\/api\/?$/, '')}${url}`;
    }
    return url;
  }
  return url;
}
