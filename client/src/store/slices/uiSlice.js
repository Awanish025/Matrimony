import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  mobileMenuOpen: false,
  shortlistedIds: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleMobileMenu(state) {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },
    closeMobileMenu(state) {
      state.mobileMenuOpen = false;
    },
    togglePreviewShortlist(state, action) {
      const id = action.payload;
      if (state.shortlistedIds.includes(id)) {
        state.shortlistedIds = state.shortlistedIds.filter((item) => item !== id);
      } else {
        state.shortlistedIds.push(id);
      }
    },
  },
});

export const { toggleMobileMenu, closeMobileMenu, togglePreviewShortlist } = uiSlice.actions;
export default uiSlice.reducer;
