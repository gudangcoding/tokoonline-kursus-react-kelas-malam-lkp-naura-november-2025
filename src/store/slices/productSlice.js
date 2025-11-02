import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_CONFIG } from '../../constants/api';
import { apiService } from '../../services/api';

// Normalize product fields (especially image URL) to be consumable by UI
const PUBLIC_BASE_URL = API_CONFIG.BASE_URL.replace(/api\/?$/, '');
const ensureAbsoluteUrl = (url) => {
  if (!url) return url;
  if (typeof url !== 'string') return url;
  if (/^https?:\/\//i.test(url)) return url;
  const trimmed = url.replace(/^\/+/, '');
  return `${PUBLIC_BASE_URL}${trimmed}`;
};

const normalizeProduct = (item) => {
  if (!item || typeof item !== 'object') return item;
  const candidateImage = item.image || item.photo || item.image_url || item.thumbnail || item.gambar || item.foto;
  return {
    ...item,
    image: ensureAbsoluteUrl(candidateImage || item.image),
  };
};

// Async thunks for products
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ page = 1, limit = 10, category = '', search = '' }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
      });
      // If category is provided, use category-based endpoint as per API routes
      const baseUrl = category
        ? `${API_CONFIG.BASE_URL}categories/${category}/products`
        : `${API_CONFIG.BASE_URL}products`;
      const response = await fetch(`${baseUrl}?${params}`);
      const data = await response.json();
      
      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to fetch products');
      }
      
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchProductDetail = createAsyncThunk(
  'products/fetchProductDetail',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}products/${productId}`);
      const data = await response.json();
      
      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to fetch product detail');
      }
      
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}categories`);
      const data = await response.json();
      
      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to fetch categories');
      }
      
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchProducts = createAsyncThunk(
  'products/searchProducts',
  async ({ query, filters = {} }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({
        q: query,
        ...filters,
      });
      
      const response = await fetch(`${API_CONFIG.BASE_URL}products/search?${params}`);
      const data = await response.json();
      
      if (!response.ok) {
        return rejectWithValue(data.message || 'Search failed');
      }
      
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Wishlist thunks
export const fetchWishlist = createAsyncThunk(
  'products/fetchWishlist',
  async (_, { rejectWithValue, getState }) => {
    try {
      const { auth } = getState();
      if (!auth?.isAuthenticated) return [];
      const res = await apiService.wishlist.get();
      const payload = res.data?.data || res.data || [];
      const ids = Array.isArray(payload)
        ? payload.map((p) => p?.id ?? p)
        : (payload.items || []).map((p) => p?.id ?? p);
      return ids;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const addToWishlist = createAsyncThunk(
  'products/addToWishlist',
  async (productId, { rejectWithValue, getState }) => {
    try {
      const { auth } = getState();
      if (!auth?.isAuthenticated) return productId; // local only
      await apiService.wishlist.add(productId);
      return productId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const removeFromWishlist = createAsyncThunk(
  'products/removeFromWishlist',
  async (productId, { rejectWithValue, getState }) => {
    try {
      const { auth } = getState();
      if (!auth?.isAuthenticated) return productId; // local only
      await apiService.wishlist.remove(productId);
      return productId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const initialState = {
  products: [],
  categories: [],
  selectedProduct: null,
  searchResults: [],
  favorites: [],
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
  filters: {
    category: '',
    priceRange: { min: 0, max: 0 },
    sortBy: 'newest',
  },
  isLoading: false,
  isLoadingDetail: false,
  isSearching: false,
  error: null,
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
    addToFavorites: (state, action) => {
      const productId = action.payload;
      if (!state.favorites.includes(productId)) {
        state.favorites.push(productId);
      }
    },
    removeFromFavorites: (state, action) => {
      const productId = action.payload;
      state.favorites = state.favorites.filter(id => id !== productId);
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    setSelectedProduct: (state, action) => {
      state.selectedProduct = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        // Support various API response structures (array or paginated object)
        const payload = action.payload;
        let newItems = [];
        if (Array.isArray(payload)) {
          newItems = payload.map(normalizeProduct);
        } else {
          const nestedData = payload?.data;
          newItems = (Array.isArray(nestedData)
            ? nestedData
            : (nestedData?.data || payload?.products || payload?.items || [])
          ).map(normalizeProduct);
        }
        const currentPage = (Array.isArray(payload) ? 1 : (payload?.current_page || payload?.meta?.current_page)) || action.meta?.arg?.page || 1;
        if (currentPage > 1) {
          state.products = [...state.products, ...newItems];
        } else {
          state.products = newItems;
        }
        const lastPage = Array.isArray(payload) ? 1 : (payload?.last_page || payload?.total_pages || payload?.meta?.last_page || 1);
        const totalItems = Array.isArray(payload) ? newItems.length : (payload?.total || payload?.total_items || payload?.meta?.total || 0);
        state.pagination = {
          currentPage,
          totalPages: lastPage,
          totalItems,
          hasNextPage: currentPage < lastPage,
          hasPrevPage: currentPage > 1,
        };
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Product Detail
      .addCase(fetchProductDetail.pending, (state) => {
        state.isLoadingDetail = true;
        state.error = null;
      })
      .addCase(fetchProductDetail.fulfilled, (state, action) => {
        state.isLoadingDetail = false;
        const raw = action.payload?.data || action.payload;
        state.selectedProduct = normalizeProduct(raw);
      })
      .addCase(fetchProductDetail.rejected, (state, action) => {
        state.isLoadingDetail = false;
        state.error = action.payload;
      })
      // Fetch Categories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload.data || action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Search Products
      .addCase(searchProducts.pending, (state) => {
        state.isSearching = true;
        state.error = null;
      })
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.isSearching = false;
        state.searchResults = action.payload.data || action.payload.products || [];
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.isSearching = false;
        state.error = action.payload;
      })
      // Wishlist
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        const ids = Array.isArray(action.payload) ? action.payload : [];
        state.favorites = ids;
      })
      .addCase(addToWishlist.fulfilled, (state, action) => {
        const pid = action.payload;
        if (!state.favorites.includes(pid)) {
          state.favorites.push(pid);
        }
      })
      .addCase(removeFromWishlist.fulfilled, (state, action) => {
        const pid = action.payload;
        state.favorites = state.favorites.filter((id) => id !== pid);
      });
  },
});

export const {
  clearError,
  setFilters,
  clearFilters,
  addToFavorites,
  removeFromFavorites,
  clearSearchResults,
  setSelectedProduct,
} = productSlice.actions;

export default productSlice.reducer;