import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  fetchFeaturedProfiles,
  fetchMembershipPlans,
  searchPublicProfiles,
} from '../../services/publicApi.js';

export const loadFeaturedProfiles = createAsyncThunk(
  'profiles/loadFeatured',
  async (limit = 6) => {
    return await fetchFeaturedProfiles(limit);
  }
);

export const loadMembershipPlans = createAsyncThunk(
  'profiles/loadPlans',
  async () => {
    return await fetchMembershipPlans();
  }
);

export const runPublicSearch = createAsyncThunk(
  'profiles/runPublicSearch',
  async (params) => {
    return await searchPublicProfiles(params);
  }
);

const profilesSlice = createSlice({
  name: 'profiles',
  initialState: {
    featured: [],
    featuredLoading: false,
    featuredError: null,
    plans: [],
    plansLoading: false,
    searchResults: [],
    searchPagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
    searchLoading: false,
    searchError: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadFeaturedProfiles.pending, (state) => {
        state.featuredLoading = true;
        state.featuredError = null;
      })
      .addCase(loadFeaturedProfiles.fulfilled, (state, action) => {
        state.featuredLoading = false;
        state.featured = action.payload;
      })
      .addCase(loadFeaturedProfiles.rejected, (state, action) => {
        state.featuredLoading = false;
        state.featuredError = action.error.message;
      })
      .addCase(loadMembershipPlans.pending, (state) => {
        state.plansLoading = true;
      })
      .addCase(loadMembershipPlans.fulfilled, (state, action) => {
        state.plansLoading = false;
        state.plans = action.payload;
      })
      .addCase(loadMembershipPlans.rejected, (state) => {
        state.plansLoading = false;
      })
      .addCase(runPublicSearch.pending, (state) => {
        state.searchLoading = true;
        state.searchError = null;
      })
      .addCase(runPublicSearch.fulfilled, (state, action) => {
        state.searchLoading = false;
        state.searchResults = action.payload.data;
        state.searchPagination = action.payload.pagination;
      })
      .addCase(runPublicSearch.rejected, (state, action) => {
        state.searchLoading = false;
        state.searchError = action.error.message;
      });
  },
});

export default profilesSlice.reducer;
