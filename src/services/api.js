import axios from 'axios';
import { API_CONFIG, HTTP_STATUS } from '../constants/api';
import { tokenStorage } from '../utils/storage';

// Create axios instance
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await tokenStorage.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling and token refresh
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === HTTP_STATUS.UNAUTHORIZED && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = await tokenStorage.getRefreshToken();
        if (refreshToken) {
        const response = await axios.post(`${API_CONFIG.BASE_URL}auth/refresh`, {
          refresh_token: refreshToken,
        });
          
          const { access_token } = response.data;
          await tokenStorage.setTokens(access_token, refreshToken);
          
          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        await tokenStorage.clearTokens();
        // You might want to dispatch a logout action here
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// API service methods
export const apiService = {
  // Generic methods
  get: (url, config = {}) => api.get(url, config),
  post: (url, data = {}, config = {}) => api.post(url, data, config),
  put: (url, data = {}, config = {}) => api.put(url, data, config),
  patch: (url, data = {}, config = {}) => api.patch(url, data, config),
  delete: (url, config = {}) => api.delete(url, config),
  
  // Authentication
  auth: {
    login: (credentials) => api.post('customers/login', credentials),
    register: (userData) => api.post('customers/register', userData),
  },

  // Customers (profile show/update)
  customers: {
    getById: (customerId) => api.get(`customers/${customerId}`),
    update: (customerId, data) => {
      if (data?.photo) {
        const form = new FormData();
        Object.entries(data).forEach(([key, value]) => {
          if (key === 'photo' && value) {
            form.append('photo', {
              uri: value,
              name: 'photo.jpg',
              type: 'image/jpeg',
            });
          } else if (value != null) {
            form.append(key, value);
          }
        });
        return api.put(`customers/${customerId}`, form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      return api.put(`customers/${customerId}`, data);
    },
    updatePhoto: (customerId, photoUri, fieldName = 'photo') => {
      const form = new FormData();
      form.append(fieldName, {
        uri: photoUri,
        name: 'photo.jpg',
        type: 'image/jpeg',
      });
      return api.put(`customers/${customerId}`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
  },
  
  // Products
  products: {
    getAll: (params = {}) => api.get('products', { params }),
    getById: (id) => api.get(`products/${id}`),
    search: (query, filters = {}) => api.get('products/search', { 
      params: { q: query, ...filters } 
    }),
    getCategories: () => api.get('categories'),
    getFeatured: () => api.get('products/featured'),
    getByCategory: (categoryId, params = {}) => api.get(`categories/${categoryId}/products`, { params }),
  },
  
  // Cart
  cart: {
    get: () => api.get('cart'),
    add: (productId, quantity, variant = null) => api.post('cart/add', {
      product_id: productId,
      quantity,
      variant,
    }),
    update: (itemId, quantity) => api.put(`cart/items/${itemId}`, { quantity }),
    remove: (itemId) => api.delete(`cart/items/${itemId}`),
    clear: () => api.delete('cart'),
    sync: (items) => api.post('cart/sync', { items }),
  },
  
  // Wishlist
  wishlist: {
    get: () => api.get('wishlists'),
    add: (productId) => api.post('wishlists', { product_id: productId }),
    remove: (productId) => api.delete(`wishlists/${productId}`),
  },
  
  // Orders
  orders: {
    create: (orderData) => api.post('orders', orderData),
    getAll: (params = {}) => api.get('orders', { params }),
    getById: (id) => api.get(`orders/${id}`),
    cancel: (id) => api.post(`orders/${id}/cancel`),
    getHistory: (params = {}) => api.get('orders/history', { params }),
  },
  
  // User
  user: {},
  
  // Reviews
  reviews: {
    getByProduct: (productId, params = {}) => api.get(`products/${productId}/reviews`, { params }),
    create: (productId, reviewData) => api.post(`products/${productId}/reviews`, reviewData),
    update: (reviewId, reviewData) => api.put(`reviews/${reviewId}`, reviewData),
    delete: (reviewId) => api.delete(`reviews/${reviewId}`),
  },
};

export default api;