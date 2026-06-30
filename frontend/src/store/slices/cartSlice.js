import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

export const fetchCart = createAsyncThunk(
  'cart/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/cart');
      return data.data;
    } catch {
      // Silently return empty cart if API unavailable
      return { items: [] };
    }
  }
);

export const addToCart = createAsyncThunk(
  'cart/add',
  async ({ productId, qty, product: productData }, { getState, rejectWithValue }) => {
    try {
      const { data } = await api.post('/cart', { productId, qty });
      return data.data;
    } catch {
      // Offline mode: add to local Redux state using product data passed in
      if (!productData) return rejectWithValue('Backend unavailable. Please start the server to use the cart.');
      const { cart } = getState();
      const existing = cart.items.find(i => (i.product?._id || i.product) === productId);
      if (existing) {
        return {
          items: cart.items.map(i =>
            (i.product?._id || i.product) === productId
              ? { ...i, qty: i.qty + qty }
              : i
          ),
        };
      }
      return {
        items: [
          ...cart.items,
          {
            _id: `local_${Date.now()}`,
            product: productId,
            name: productData.name,
            image: productData.images?.[0]?.url || '',
            price: productData.price,
            qty,
          },
        ],
      };
    }
  }
);

export const updateCartItem = createAsyncThunk(
  'cart/update',
  async ({ itemId, qty }, { getState }) => {
    try {
      const { data } = await api.put(`/cart/${itemId}`, { qty });
      return data.data;
    } catch {
      const { cart } = getState();
      if (qty <= 0) return { items: cart.items.filter(i => i._id !== itemId) };
      return { items: cart.items.map(i => i._id === itemId ? { ...i, qty } : i) };
    }
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/remove',
  async (itemId, { getState }) => {
    try {
      const { data } = await api.delete(`/cart/${itemId}`);
      return data.data;
    } catch {
      const { cart } = getState();
      return { items: cart.items.filter(i => i._id !== itemId) };
    }
  }
);

export const clearCart = createAsyncThunk(
  'cart/clear',
  async () => {
    try {
      await api.delete('/cart');
    } catch { /* ignore */ }
    return { items: [] };
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    resetCart: (state) => {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    const setCart = (state, action) => {
      state.loading = false;
      state.items = action.payload?.items || [];
    };

    builder
      .addCase(fetchCart.pending, (state) => { state.loading = true; })
      .addCase(fetchCart.fulfilled, setCart)
      .addCase(fetchCart.rejected, (state) => { state.loading = false; })

      .addCase(addToCart.pending, (state) => { state.loading = true; })
      .addCase(addToCart.fulfilled, (state, action) => {
        setCart(state, action);
        toast.success('Added to cart!');
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        toast.error(action.payload || 'Failed to add to cart');
      })

      .addCase(updateCartItem.fulfilled, setCart)
      .addCase(removeFromCart.fulfilled, (state, action) => {
        setCart(state, action);
        toast.success('Item removed from cart');
      })
      .addCase(clearCart.fulfilled, (state) => { state.items = []; });
  },
});

export const { resetCart } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) =>
  state.cart.items.reduce((total, item) => total + item.qty, 0);
export const selectCartTotal = (state) =>
  state.cart.items.reduce((total, item) => total + item.price * item.qty, 0);

export default cartSlice.reducer;
