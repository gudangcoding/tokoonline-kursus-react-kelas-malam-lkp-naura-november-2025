import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cartStorage } from '../../utils/storage';
import { API_CONFIG } from '../../constants/api';

// Async thunks for cart operations
export const loadCartFromStorage = createAsyncThunk(
  'cart/loadFromStorage',
  async (_, { rejectWithValue }) => {
    try {
      const cartData = await cartStorage.getCartData();
      return cartData;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const syncCartWithServer = createAsyncThunk(
  'cart/syncWithServer',
  async (cartItems, { rejectWithValue, getState }) => {
    try {
      const { auth } = getState();
      if (!auth.isAuthenticated) {
        return cartItems; // Return local cart if not authenticated
      }
      
      const response = await fetch(`${API_CONFIG.BASE_URL}cart/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.token}`,
        },
        body: JSON.stringify({ items: cartItems }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to sync cart');
      }
      
      return data.items || cartItems;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
  isLoading: false,
  error: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { product, quantity = 1, selectedVariant = null } = action.payload;
      const existingItemIndex = state.items.findIndex(
        item => 
          item.product.id === product.id && 
          JSON.stringify(item.selectedVariant) === JSON.stringify(selectedVariant)
      );
      
      if (existingItemIndex >= 0) {
        state.items[existingItemIndex].quantity += quantity;
      } else {
        state.items.push({
          id: `${product.id}_${Date.now()}`,
          product,
          quantity,
          selectedVariant,
          addedAt: new Date().toISOString(),
        });
      }
      
      cartSlice.caseReducers.calculateTotals(state);
      cartStorage.setCartData(state.items);
    },
    
    removeFromCart: (state, action) => {
      const itemId = action.payload;
      state.items = state.items.filter(item => item.id !== itemId);
      cartSlice.caseReducers.calculateTotals(state);
      cartStorage.setCartData(state.items);
    },
    
    updateQuantity: (state, action) => {
      const { itemId, quantity } = action.payload;
      const item = state.items.find(item => item.id === itemId);
      
      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter(item => item.id !== itemId);
        } else {
          item.quantity = quantity;
        }
        cartSlice.caseReducers.calculateTotals(state);
        cartStorage.setCartData(state.items);
      }
    },
    
    clearCart: (state) => {
      state.items = [];
      state.totalItems = 0;
      state.totalPrice = 0;
      cartStorage.clearCartData();
    },
    
    calculateTotals: (state) => {
      state.totalItems = state.items.reduce((total, item) => total + item.quantity, 0);
      state.totalPrice = state.items.reduce((total, item) => {
        const price = item.selectedVariant?.price || item.product.price;
        return total + (price * item.quantity);
      }, 0);
    },
    
    clearError: (state) => {
      state.error = null;
    },
  },
  
  extraReducers: (builder) => {
    builder
      // Load from storage
      .addCase(loadCartFromStorage.fulfilled, (state, action) => {
        state.items = action.payload || [];
        cartSlice.caseReducers.calculateTotals(state);
      })
      .addCase(loadCartFromStorage.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Sync with server
      .addCase(syncCartWithServer.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(syncCartWithServer.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload || [];
        cartSlice.caseReducers.calculateTotals(state);
        cartStorage.setCartData(state.items);
      })
      .addCase(syncCartWithServer.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  calculateTotals,
  clearError,
} = cartSlice.actions;

export default cartSlice.reducer;