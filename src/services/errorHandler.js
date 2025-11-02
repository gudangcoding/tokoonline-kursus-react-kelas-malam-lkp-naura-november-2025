import { HTTP_STATUS } from '../constants/api';

// Error types
export const ERROR_TYPES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
};

// Error messages in Indonesian
export const ERROR_MESSAGES = {
  [ERROR_TYPES.NETWORK_ERROR]: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
  [ERROR_TYPES.VALIDATION_ERROR]: 'Data yang dimasukkan tidak valid.',
  [ERROR_TYPES.AUTHENTICATION_ERROR]: 'Sesi Anda telah berakhir. Silakan login kembali.',
  [ERROR_TYPES.AUTHORIZATION_ERROR]: 'Anda tidak memiliki akses untuk melakukan tindakan ini.',
  [ERROR_TYPES.NOT_FOUND_ERROR]: 'Data yang dicari tidak ditemukan.',
  [ERROR_TYPES.SERVER_ERROR]: 'Terjadi kesalahan pada server. Silakan coba lagi nanti.',
  [ERROR_TYPES.UNKNOWN_ERROR]: 'Terjadi kesalahan yang tidak diketahui.',
};

// Parse error from API response
export const parseApiError = (error) => {
  if (!error.response) {
    // Network error
    return {
      type: ERROR_TYPES.NETWORK_ERROR,
      message: ERROR_MESSAGES[ERROR_TYPES.NETWORK_ERROR],
      details: error.message,
    };
  }

  const { status, data } = error.response;
  let errorType = ERROR_TYPES.UNKNOWN_ERROR;
  let message = ERROR_MESSAGES[ERROR_TYPES.UNKNOWN_ERROR];

  switch (status) {
    case HTTP_STATUS.BAD_REQUEST:
      errorType = ERROR_TYPES.VALIDATION_ERROR;
      message = data.message || ERROR_MESSAGES[ERROR_TYPES.VALIDATION_ERROR];
      break;
    
    case HTTP_STATUS.UNAUTHORIZED:
      errorType = ERROR_TYPES.AUTHENTICATION_ERROR;
      message = data.message || ERROR_MESSAGES[ERROR_TYPES.AUTHENTICATION_ERROR];
      break;
    
    case HTTP_STATUS.FORBIDDEN:
      errorType = ERROR_TYPES.AUTHORIZATION_ERROR;
      message = data.message || ERROR_MESSAGES[ERROR_TYPES.AUTHORIZATION_ERROR];
      break;
    
    case HTTP_STATUS.NOT_FOUND:
      errorType = ERROR_TYPES.NOT_FOUND_ERROR;
      message = data.message || ERROR_MESSAGES[ERROR_TYPES.NOT_FOUND_ERROR];
      break;
    
    case HTTP_STATUS.INTERNAL_SERVER_ERROR:
      errorType = ERROR_TYPES.SERVER_ERROR;
      message = data.message || ERROR_MESSAGES[ERROR_TYPES.SERVER_ERROR];
      break;
    
    default:
      message = data.message || ERROR_MESSAGES[ERROR_TYPES.UNKNOWN_ERROR];
  }

  return {
    type: errorType,
    message,
    details: data.errors || data.details || null,
    status,
  };
};

// Handle validation errors
export const parseValidationErrors = (errors) => {
  if (!errors || typeof errors !== 'object') {
    return {};
  }

  const parsedErrors = {};
  Object.keys(errors).forEach(field => {
    if (Array.isArray(errors[field])) {
      parsedErrors[field] = errors[field][0]; // Take first error message
    } else {
      parsedErrors[field] = errors[field];
    }
  });

  return parsedErrors;
};

// Show user-friendly error message
export const getErrorMessage = (error) => {
  if (typeof error === 'string') {
    return error;
  }

  if (error?.message) {
    return error.message;
  }

  return ERROR_MESSAGES[ERROR_TYPES.UNKNOWN_ERROR];
};

// Check if error is retryable
export const isRetryableError = (error) => {
  const retryableTypes = [
    ERROR_TYPES.NETWORK_ERROR,
    ERROR_TYPES.SERVER_ERROR,
  ];

  return retryableTypes.includes(error.type);
};

// Log error for debugging
export const logError = (error, context = '') => {
  if (__DEV__) {
    console.group(`🚨 Error ${context ? `in ${context}` : ''}`);
    console.error('Error details:', error);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    console.groupEnd();
  }
};