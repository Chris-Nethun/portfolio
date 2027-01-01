import axios from 'axios';

export const IS_STATIC_MODE = import.meta.env.VITE_STATIC_MODE === 'true';

const BASE_URL = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');

const STATIC_DATA_MAP = {
  '/profile': 'data/profile.json',
  '/skills': 'data/skills.json',
  '/projects': 'data/projects.json',
  '/experience': 'data/experience.json',
  '/education': 'data/education.json',
  '/certifications': 'data/certifications.json',
};

const axiosInstance = axios.create({
  baseURL: '/api',
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (!error.config.url.includes('/auth/verify')) {
        localStorage.removeItem('adminToken');
      }
    }
    return Promise.reject(error);
  }
);

const API = {
  get: async (url, config) => {
    if (IS_STATIC_MODE) {
      const cleanPath = (url || '').split('?')[0];
      const staticFile = STATIC_DATA_MAP[cleanPath];
      if (staticFile) {
        const res = await fetch(`${BASE_URL}${staticFile}`);
        if (!res.ok) {
          throw new Error(`Failed to load static data: ${staticFile}`);
        }
        const json = await res.json();
        return { status: 200, data: json };
      }
    }
    return axiosInstance.get(url, config);
  },
  post: (...args) => axiosInstance.post(...args),
  put: (...args) => axiosInstance.put(...args),
  delete: (...args) => axiosInstance.delete(...args),
  patch: (...args) => axiosInstance.patch(...args),
};

export const getAssetUrl = (path) => {
  if (!path) return '';
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('blob:')
  ) {
    return path;
  }
  const normalized = path.replace(/^\/+/, '');
  if (normalized.startsWith('uploads/')) {
    return `${BASE_URL}${normalized}`;
  }
  return `${BASE_URL}uploads/${normalized}`;
};

export default API;
