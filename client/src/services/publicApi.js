import { api } from './api.js';

export async function fetchHealthStatus() {
  const { data } = await api.get('/health');
  return data;
}

export async function fetchFeaturedProfiles(limit = 6) {
  const { data } = await api.get('/profiles/featured', { params: { limit } });
  return data.data;
}

export async function searchPublicProfiles(params) {
  const { data } = await api.get('/profiles/search', { params });
  return data;
}

export async function fetchPublicProfileById(id) {
  const { data } = await api.get(`/profiles/${id}`);
  return data.data;
}

export async function fetchMembershipPlans() {
  const { data } = await api.get('/plans');
  return data.data;
}

export async function submitContactInquiry(payload) {
  const { data } = await api.post('/contact', payload);
  return data;
}
