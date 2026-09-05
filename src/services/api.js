import axios from 'axios';
import toast from 'react-hot-toast';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor — attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');
        const { data } = await axios.post(`${BASE_URL}/auth/refresh-token`, { refreshToken });
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('refreshToken', data.data.refreshToken);
        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  verifyEmail: (data) => api.post('/auth/verify-email', data),
  resendOtp: (data) => api.post('/auth/resend-otp', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  verifyResetOtp: (data) => api.post('/auth/verify-reset-otp', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  getMe: () => api.get('/auth/me'),
};

// Menu
export const menuAPI = {
  getAll: (params) => api.get('/menu', { params }),
  getById: (id) => api.get(`/menu/${id}`),
  getCategories: () => api.get('/menu/categories'),
  create: (data) => api.post('/menu', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/menu/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/menu/${id}`),
  toggleAvailability: (id) => api.patch(`/menu/${id}/availability`),
  addReview: (id, data) => api.post(`/menu/${id}/review`, data),
};

// Tables
export const tableAPI = {
  getAll: (params) => api.get('/tables', { params }),
  getAvailability: (params) => api.get('/tables/availability', { params }),
  getById: (id) => api.get(`/tables/${id}`),
  create: (data) => api.post('/tables', data),
  update: (id, data) => api.put(`/tables/${id}`, data),
  updateStatus: (id, data) => api.patch(`/tables/${id}/status`, data),
  delete: (id) => api.delete(`/tables/${id}`),
};

// Reservations
export const reservationAPI = {
  getSlots: (params) => api.get('/reservations/slots', { params }),
  create: (data) => api.post('/reservations', data),
  getAll: (params) => api.get('/reservations', { params }),
  getById: (id) => api.get(`/reservations/${id}`),
  cancel: (id, data) => api.patch(`/reservations/${id}/cancel`, data),
  updateStatus: (id, data) => api.patch(`/reservations/${id}/status`, data),
};

// Orders
export const orderAPI = {
  place: (data) => api.post('/orders', data),
  getAll: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  getInvoice: (id) => api.get(`/orders/${id}/invoice`),
  cancel: (id, data) => api.patch(`/orders/${id}/cancel`, data),
  updateStatus: (id, data) => api.patch(`/orders/${id}/status`, data),
};

// Kitchen
export const kitchenAPI = {
  getOrders: () => api.get('/kitchen/orders'),
  getStats: () => api.get('/kitchen/stats'),
  updateItemStatus: (id, data) => api.patch(`/kitchen/orders/${id}/item-status`, data),
  markReady: (id) => api.patch(`/kitchen/orders/${id}/ready`),
};

// Payments
export const paymentAPI = {
  createStripeIntent: (data) => api.post('/payments/stripe/create-intent', data),
  confirmStripe: (data) => api.post('/payments/stripe/confirm', data),
  createRazorpayOrder: (data) => api.post('/payments/razorpay/create-order', data),
  verifyRazorpay: (data) => api.post('/payments/razorpay/verify', data),
  markCash: (data) => api.post('/payments/cash', data),
  getAll: (params) => api.get('/payments', { params }),
  refund: (id, data) => api.post(`/payments/${id}/refund`, data),
};

// Inventory
export const inventoryAPI = {
  getAll: (params) => api.get('/inventory', { params }),
  getById: (id) => api.get(`/inventory/${id}`),
  getLowStock: () => api.get('/inventory/alerts/low-stock'),
  create: (data) => api.post('/inventory', data),
  update: (id, data) => api.put(`/inventory/${id}`, data),
  restock: (id, data) => api.post(`/inventory/${id}/restock`, data),
  delete: (id) => api.delete(`/inventory/${id}`),
};

// Admin
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getSalesReport: (params) => api.get('/admin/sales-report', { params }),
  getPopularDishes: () => api.get('/admin/popular-dishes'),
  getRevenueBreakdown: () => api.get('/admin/revenue-breakdown'),
  getUsers: (params) => api.get('/admin/users', { params }),
  createStaff: (data) => api.post('/admin/users/staff', data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deactivateUser: (id) => api.delete(`/admin/users/${id}`),
};

// Notifications
export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// User
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  uploadAvatar: (data) => api.post('/users/avatar', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getOrderHistory: (params) => api.get('/users/order-history', { params }),
  getLoyalty: () => api.get('/users/loyalty'),
};

export default api;
