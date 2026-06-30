import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

// Helper to retrieve/save mock orders from localStorage
const getMockOrders = () => {
  const stored = localStorage.getItem('mock_orders');
  return stored ? JSON.parse(stored) : [];
};

const saveMockOrder = (newOrder) => {
  const orders = getMockOrders();
  orders.unshift(newOrder);
  localStorage.setItem('mock_orders', JSON.stringify(orders));
};

export const createOrder = createAsyncThunk(
  'orders/create',
  async (orderData, { getState, rejectWithValue, dispatch }) => {
    try {
      const { data } = await api.post('/orders', orderData);
      return data.data;
    } catch (err) {
      // Backend/DB offline fallback
      const state = getState();
      const cartItems = state.cart?.items || [];
      const user = state.auth?.user;

      if (!user) {
        return rejectWithValue('User must be logged in to place an order');
      }
      if (cartItems.length === 0) {
        return rejectWithValue('Your cart is empty');
      }

      const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
      const shippingPrice = itemsPrice > 100 ? 0 : 9.99;
      const taxPrice = parseFloat((0.1 * itemsPrice).toFixed(2));
      const totalPrice = parseFloat((itemsPrice + shippingPrice + taxPrice).toFixed(2));

      const newOrder = {
        _id: `mock_order_${Date.now()}`,
        user: { _id: user._id, name: user.name, email: user.email },
        orderItems: cartItems.map(item => ({
          product: item.product?._id || item.product,
          name: item.name,
          image: item.image,
          price: item.price,
          qty: item.qty,
        })),
        shippingAddress: orderData.shippingAddress,
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
        isPaid: false,
        isDelivered: false,
        status: 'Pending',
        paymentMethod: orderData.paymentMethod || 'Cash on Delivery',
        createdAt: new Date().toISOString(),
      };

      saveMockOrder(newOrder);
      
      // Auto-clear cart in offline mode
      import('./cartSlice.js').then(m => {
        dispatch(m.clearCart());
      });

      return newOrder;
    }
  }
);

export const fetchMyOrders = createAsyncThunk(
  'orders/fetchMy',
  async (params, { getState, rejectWithValue }) => {
    try {
      const { data } = await api.get('/orders/my-orders', { params });
      return data.data;
    } catch (err) {
      // Backend/DB offline fallback
      const state = getState();
      const user = state.auth?.user;
      if (!user) return rejectWithValue('Not authorized');

      const allMockOrders = getMockOrders();
      const myOrders = allMockOrders.filter(
        o => (o.user?._id || o.user) === user._id
      );

      const page = params?.page || 1;
      const limit = params?.limit || 10;
      const total = myOrders.length;
      const pages = Math.ceil(total / limit);
      const start = (page - 1) * limit;

      return {
        orders: myOrders.slice(start, start + limit),
        page,
        pages,
        total,
      };
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  'orders/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      return data.data;
    } catch (err) {
      // Backend/DB offline fallback
      const allMockOrders = getMockOrders();
      const order = allMockOrders.find(o => o._id === id);
      if (order) return order;
      return rejectWithValue('Order not found');
    }
  }
);

export const fetchAllOrders = createAsyncThunk(
  'orders/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/orders', { params });
      return data.data;
    } catch (err) {
      // Backend/DB offline fallback
      const allMockOrders = getMockOrders();
      const page = params?.page || 1;
      const limit = params?.limit || 10;
      const total = allMockOrders.length;
      const pages = Math.ceil(total / limit);
      const start = (page - 1) * limit;

      return {
        orders: allMockOrders.slice(start, start + limit),
        page,
        pages,
        total,
      };
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/orders/${id}/status`, { status });
      return data.data;
    } catch (err) {
      // Backend/DB offline fallback
      const allMockOrders = getMockOrders();
      const index = allMockOrders.findIndex(o => o._id === id);
      if (index === -1) return rejectWithValue('Order not found');

      const order = allMockOrders[index];
      order.status = status;
      if (status === 'Delivered') {
        order.isDelivered = true;
        order.deliveredAt = new Date().toISOString();
      }
      if (status === 'Processing' || status === 'Shipped' || status === 'Delivered') {
        order.isPaid = true;
        order.paidAt = new Date().toISOString();
      }

      allMockOrders[index] = order;
      localStorage.setItem('mock_orders', JSON.stringify(allMockOrders));
      return order;
    }
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    orders: [],
    order: null,
    loading: false,
    success: false,
    error: null,
    page: 1,
    pages: 1,
    total: 0,
  },
  reducers: {
    resetOrderSuccess: (state) => { state.success = false; state.order = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.order = action.payload;
        toast.success('Order placed successfully!');
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        toast.error(action.payload || 'Failed to place order');
      })

      .addCase(fetchMyOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
        state.page = action.payload.page;
        state.pages = action.payload.pages;
        state.total = action.payload.total;
      })
      .addCase(fetchMyOrders.rejected, (state) => { state.loading = false; })

      .addCase(fetchOrderById.pending, (state) => { state.loading = true; state.order = null; })
      .addCase(fetchOrderById.fulfilled, (state, action) => { state.loading = false; state.order = action.payload; })
      .addCase(fetchOrderById.rejected, (state) => { state.loading = false; })

      .addCase(fetchAllOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
        state.page = action.payload.page;
        state.pages = action.payload.pages;
        state.total = action.payload.total;
      })
      .addCase(fetchAllOrders.rejected, (state) => { state.loading = false; })

      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const idx = state.orders.findIndex(o => o._id === action.payload._id);
        if (idx !== -1) state.orders[idx] = action.payload;
        toast.success('Order status updated!');
      });
  },
});

export const { resetOrderSuccess } = orderSlice.actions;
export default orderSlice.reducer;
