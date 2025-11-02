import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

// Storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_DATA: 'user_data',
  CART_DATA: 'cart_data',
  RECENT_SEARCHES: 'recent_searches',
  FAVORITES: 'favorites',
  ONBOARDING_COMPLETED: 'onboarding_completed',
};

// Secure storage for sensitive data (tokens)
let secureAvailableCache = null;
const isSecureAvailable = async () => {
  if (secureAvailableCache != null) return secureAvailableCache;
  try {
    const available = await SecureStore.isAvailableAsync();
    secureAvailableCache = available;
    return available;
  } catch {
    secureAvailableCache = false;
    return false;
  }
};

export const secureStorage = {
  async setItem(key, value) {
    const available = await isSecureAvailable();
    if (available) {
      try {
        await SecureStore.setItemAsync(key, value);
        return;
      } catch {
        // Fallback to AsyncStorage silently
      }
    }
    await AsyncStorage.setItem(key, value);
  },

  async getItem(key) {
    const available = await isSecureAvailable();
    if (available) {
      try {
        const v = await SecureStore.getItemAsync(key);
        if (v != null) return v;
      } catch {
        // Fallback
      }
    }
    return await AsyncStorage.getItem(key);
  },

  async removeItem(key) {
    const available = await isSecureAvailable();
    if (available) {
      try {
        await SecureStore.deleteItemAsync(key);
        return;
      } catch {
        // Fallback
      }
    }
    await AsyncStorage.removeItem(key);
  },

  async clear() {
    const keys = Object.values(STORAGE_KEYS);
    const available = await isSecureAvailable();
    if (available) {
      try {
        await Promise.all(keys.map(key => SecureStore.deleteItemAsync(key)));
        return;
      } catch {
        // Fallback
      }
    }
    await Promise.all(keys.map(key => AsyncStorage.removeItem(key)));
  },
};

// Regular storage for non-sensitive data
export const storage = {
  async setItem(key, value) {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (error) {
      console.error('Error storing data:', error);
      throw error;
    }
  },

  async getItem(key) {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error('Error retrieving data:', error);
      return null;
    }
  },

  async removeItem(key) {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing data:', error);
      throw error;
    }
  },

  async clear() {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
      throw error;
    }
  },

  async getAllKeys() {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      console.error('Error getting all keys:', error);
      return [];
    }
  },
};

// Token management
export const tokenStorage = {
  async setTokens(accessToken, refreshToken) {
    await secureStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, accessToken);
    if (refreshToken) {
      await secureStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    }
  },

  async getAccessToken() {
    return await secureStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  async getRefreshToken() {
    return await secureStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  },

  async clearTokens() {
    await secureStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    await secureStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  },
};

// User data management
export const userStorage = {
  async setUserData(userData) {
    await storage.setItem(STORAGE_KEYS.USER_DATA, userData);
  },

  async getUserData() {
    return await storage.getItem(STORAGE_KEYS.USER_DATA);
  },

  async clearUserData() {
    await storage.removeItem(STORAGE_KEYS.USER_DATA);
  },
};

// Cart data management
export const cartStorage = {
  async setCartData(cartData) {
    await storage.setItem(STORAGE_KEYS.CART_DATA, cartData);
  },

  async getCartData() {
    return await storage.getItem(STORAGE_KEYS.CART_DATA) || [];
  },

  async clearCartData() {
    await storage.removeItem(STORAGE_KEYS.CART_DATA);
  },
};