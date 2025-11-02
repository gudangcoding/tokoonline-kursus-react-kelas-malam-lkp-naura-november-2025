// API Configuration
export const API_CONFIG = {
  BASE_URL: 'http://192.168.1.12/tokoonline/public/api/',
  TIMEOUT: 10000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};

// API Endpoints
export const API_ENDPOINTS = {
  // Customers (Auth & Profile)
  CUSTOMERS: '/customers', // base path
  CUSTOMERS_REGISTER: '/customers/register',
  CUSTOMERS_LOGIN: '/customers/login',
  // Note: update & show use dynamic path: `/customers/{customer}`

  // Products
  PRODUCTS: '/products',
  PRODUCT_DETAIL: '/products',
  CATEGORIES: '/categories',
  SEARCH_PRODUCTS: '/products/search',
  
  // Cart
  CART: '/cart',
  ADD_TO_CART: '/cart/add',
  UPDATE_CART: '/cart/update',
  REMOVE_FROM_CART: '/cart/remove',
  
  // Orders
  ORDERS: '/orders',
  CREATE_ORDER: '/orders/create',
  ORDER_DETAIL: '/orders',
  ORDER_HISTORY: '/orders/history',
};

// Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};