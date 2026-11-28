import { configureStore } from '@reduxjs/toolkit';
import uiReducer from './slices/uiSlice.js';
import profilesReducer from './slices/profilesSlice.js';
import authReducer from './slices/authSlice.js';

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    profiles: profilesReducer,
    auth: authReducer,
  },
});
