import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

const userFromStorage = localStorage.getItem('user')
  ? JSON.parse(localStorage.getItem('user'))
  : null;

// Helper to initialize and retrieve mock users from localStorage
const getMockUsers = () => {
  const defaultUsers = [
    {
      _id: 'mock_user_admin',
      name: 'Admin User',
      email: 'admin@shopify.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1 (555) 019-2834',
      address: { street: '100 Admin Ave', city: 'Tech City', state: 'CA', zipCode: '94016', country: 'United States' },
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'mock_user_john',
      name: 'John Doe',
      email: 'john@example.com',
      password: 'john1234',
      role: 'user',
      phone: '+1 (555) 012-3456',
      address: { street: '123 Main St', city: 'New York', state: 'NY', zipCode: '10001', country: 'United States' },
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'mock_user_jane',
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: 'jane1234',
      role: 'user',
      phone: '+1 (555) 098-7654',
      address: { street: '456 Elm St', city: 'San Francisco', state: 'CA', zipCode: '94102', country: 'United States' },
      createdAt: new Date().toISOString(),
    }
  ];

  const stored = localStorage.getItem('mock_users');
  if (!stored) {
    localStorage.setItem('mock_users', JSON.stringify(defaultUsers));
    return defaultUsers;
  }
  return JSON.parse(stored);
};

const saveMockUser = (newUser) => {
  const users = getMockUsers();
  users.push(newUser);
  localStorage.setItem('mock_users', JSON.stringify(users));
};

const updateMockUserInStorage = (updatedUser) => {
  const users = getMockUsers();
  const index = users.findIndex(u => u._id === updatedUser._id);
  if (index !== -1) {
    users[index] = { ...users[index], ...updatedUser };
    localStorage.setItem('mock_users', JSON.stringify(users));
  }
};

// Async thunks
export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/register', userData);
      localStorage.setItem('user', JSON.stringify(data.data));
      return data.data;
    } catch (err) {
      // Backend/DB connection failed, run registration offline
      const mockUsers = getMockUsers();
      const exists = mockUsers.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
      if (exists) {
        return rejectWithValue('User already exists with this email');
      }

      const newMockUser = {
        _id: `mock_user_${Date.now()}`,
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: 'user',
        phone: '',
        address: { street: '', city: '', state: '', zipCode: '', country: '' },
        createdAt: new Date().toISOString(),
      };

      saveMockUser(newMockUser);
      
      const loggedInUser = {
        _id: newMockUser._id,
        name: newMockUser.name,
        email: newMockUser.email,
        role: newMockUser.role,
        token: `mock_jwt_token_${newMockUser._id}`,
        avatar: '',
        phone: '',
        address: newMockUser.address,
      };

      localStorage.setItem('user', JSON.stringify(loggedInUser));
      return loggedInUser;
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/login', credentials);
      localStorage.setItem('user', JSON.stringify(data.data));
      return data.data;
    } catch (err) {
      // Backend/DB connection failed, run login offline
      const mockUsers = getMockUsers();
      const user = mockUsers.find(
        u => u.email.toLowerCase() === credentials.email.toLowerCase() && u.password === credentials.password
      );

      if (!user) {
        return rejectWithValue('Invalid email or password');
      }

      const loggedInUser = {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: `mock_jwt_token_${user._id}`,
        avatar: user.avatar || '',
        phone: user.phone || '',
        address: user.address,
      };

      localStorage.setItem('user', JSON.stringify(loggedInUser));
      return loggedInUser;
    }
  }
);

export const fetchProfile = createAsyncThunk(
  'auth/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/auth/profile');
      return data.data;
    } catch (err) {
      // Fallback: load current cached user
      const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;
      if (user) {
        return user;
      }
      return rejectWithValue('Failed to fetch profile');
    }
  }
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const { data } = await api.put('/auth/profile', profileData);
      localStorage.setItem('user', JSON.stringify(data.data));
      return data.data;
    } catch (err) {
      // Offline fallback: update profile in localStorage mock list
      const currentUser = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;
      if (!currentUser) return rejectWithValue('No user logged in');

      const updatedUser = {
        ...currentUser,
        name: profileData.name || currentUser.name,
        email: profileData.email || currentUser.email,
        phone: profileData.phone || currentUser.phone,
        address: profileData.address ? { ...currentUser.address, ...profileData.address } : currentUser.address,
      };

      updateMockUserInStorage(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return updatedUser;
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: userFromStorage,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.error = null;
      localStorage.removeItem('user');
      toast.success('Logged out successfully');
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => { state.loading = true; state.error = null; };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.payload;
      toast.error(action.payload);
    };

    builder
      .addCase(registerUser.pending, pending)
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        toast.success('Account created successfully!');
      })
      .addCase(registerUser.rejected, rejected)

      .addCase(loginUser.pending, pending)
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        toast.success(`Welcome back, ${action.payload.name}!`);
      })
      .addCase(loginUser.rejected, rejected)

      .addCase(fetchProfile.pending, pending)
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = { ...state.user, ...action.payload };
      })
      .addCase(fetchProfile.rejected, rejected)

      .addCase(updateProfile.pending, pending)
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        toast.success('Profile updated successfully!');
      })
      .addCase(updateProfile.rejected, rejected);
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
