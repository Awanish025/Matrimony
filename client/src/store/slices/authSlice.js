import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { TOKEN_STORAGE_KEY } from '../../services/api.js';
import {
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
} from '../../services/authApi.js';
import { fetchNotifications } from '../../services/memberApi.js';
import { disconnectSocket } from '../../services/socketClient.js';

export const hydrateAuth = createAsyncThunk('auth/hydrate', async () => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return null;
  const me = await fetchCurrentUser();
  let unreadNotifications = 0;
  try {
    const notif = await fetchNotifications();
    unreadNotifications = notif.unreadCount || 0;
  } catch {
    unreadNotifications = 0;
  }
  return { ...me, token, unreadNotifications };
});

export const loginUser = createAsyncThunk('auth/login', async (credentials) => {
  const result = await loginAccount(credentials);
  localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
  return result;
});

export const registerUser = createAsyncThunk('auth/register', async (payload) => {
  const result = await registerAccount(payload);
  localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
  return result;
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await logoutAccount();
  } catch {
    // Ignore errors when invalidating already-expired session
  }
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  disconnectSocket();
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    profile: null,
    token: localStorage.getItem(TOKEN_STORAGE_KEY) || null,
    isAuthenticated: false,
    authChecked: false,
    loading: false,
    unreadNotifications: 0,
  },
  reducers: {
    setAuthUser(state, action) {
      state.user = action.payload;
    },
    setAuthProfile(state, action) {
      state.profile = action.payload;
    },
    setAuthToken(state, action) {
      state.token = action.payload;
      if (action.payload) {
        localStorage.setItem(TOKEN_STORAGE_KEY, action.payload);
      }
    },
    setUnreadNotifications(state, action) {
      state.unreadNotifications = action.payload;
    },
    incrementUnreadNotifications(state) {
      state.unreadNotifications += 1;
    },
    clearSessionState(state) {
      state.user = null;
      state.profile = null;
      state.token = null;
      state.isAuthenticated = false;
      state.unreadNotifications = 0;
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      disconnectSocket();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.authChecked = true;
        if (action.payload) {
          state.user = action.payload.user;
          state.profile = action.payload.profile;
          state.token = action.payload.token;
          state.unreadNotifications = action.payload.unreadNotifications || 0;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.profile = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(hydrateAuth.rejected, (state) => {
        state.loading = false;
        state.authChecked = true;
        state.user = null;
        state.profile = null;
        state.token = null;
        state.isAuthenticated = false;
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.authChecked = true;
        state.user = action.payload.user;
        state.profile = action.payload.profile;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state) => {
        state.loading = false;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.authChecked = true;
        state.user = action.payload.user;
        state.profile = action.payload.profile;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state) => {
        state.loading = false;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.profile = null;
        state.token = null;
        state.isAuthenticated = false;
        state.unreadNotifications = 0;
      });
  },
});

export const {
  setAuthUser,
  setAuthProfile,
  setAuthToken,
  setUnreadNotifications,
  incrementUnreadNotifications,
  clearSessionState,
} = authSlice.actions;

export default authSlice.reducer;
