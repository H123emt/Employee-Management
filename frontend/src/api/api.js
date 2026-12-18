import axios from 'axios';
import { dummyData } from './dummyData';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const isDeployedHost =
  typeof window !== 'undefined' &&
  !['localhost', '127.0.0.1'].includes(window.location.hostname);
const isLocalApiUrl = /localhost|127\.0\.0\.1/.test(BASE_URL);

const IS_DEMO_MODE =
  import.meta.env.VITE_DEMO_MODE === 'true' ||
  !import.meta.env.VITE_API_BASE_URL ||
  (isDeployedHost && isLocalApiUrl);

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  ...(IS_DEMO_MODE ? { adapter: dummyData } : {}),
});

let onUnauthorizedCallback = null;

export const setUnauthorizedHandler = (cb) => {
  onUnauthorizedCallback = cb;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const reqUrl = error.config?.url || '';
    if (
      status === 401 &&
      !reqUrl.includes('/auth/login') &&
      !reqUrl.includes('/auth/me') &&
      onUnauthorizedCallback
    ) {
      onUnauthorizedCallback();
    }
    return Promise.reject(error);
  }
);

export const getFileUrl = (relativePath) => {
  if (!relativePath) return '';
  if (relativePath.startsWith('http') || relativePath.startsWith('data:')) return relativePath;
  const root = BASE_URL.replace(/\/api\/?$/, '');
  return `${root}${relativePath}`;
};

export default api;
