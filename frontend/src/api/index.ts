import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// ── Attach JWT to every request ──────────────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Global response interceptor: handle 401 / 403 ───────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid → clear session and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register:       (data: any) => api.post('/auth/register', data),
  login:          (data: any) => api.post('/auth/login', data),
  updatePassword: (data: any) => api.put('/auth/password', data),
};

export const usersAPI = {
  getAll: (params?: any) => api.get('/users', { params }),
  getOne: (id: number)   => api.get(`/users/${id}`),
};

export const storesAPI = {
  getAll:    (params?: any) => api.get('/stores', { params }),
  getOne:    (id: number)   => api.get(`/stores/${id}`),
  create:    (data: any)    => api.post('/stores', data),
  getMyStore: ()            => api.get('/stores/my-store'),
};

export const ratingsAPI = {
  submit: (store_id: number, value: number) => api.post('/ratings', { store_id, value }),
};

export const adminAPI = {
  getDashboard: ()          => api.get('/admin/dashboard'),
  createUser:   (data: any) => api.post('/admin/users', data),
  createStore:  (data: any) => api.post('/admin/stores', data),
};

export default api;
