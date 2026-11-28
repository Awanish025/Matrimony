import { api } from './api.js';

export async function fetchAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data.data;
}

export async function fetchAdminUsers(params = {}) {
  const { data } = await api.get('/admin/users', { params });
  return data;
}

export async function updateAdminUserStatus(userId, accountStatus, suspensionReason = '') {
  const { data } = await api.patch(`/admin/users/${userId}/status`, {
    accountStatus,
    suspensionReason,
  });
  return data;
}

export async function fetchVerificationQueue(status = 'pending') {
  const { data } = await api.get('/admin/verifications', { params: { status } });
  return data.data;
}

export async function submitVerificationDecision(profileId, decision, reason = '') {
  const { data } = await api.patch(`/admin/verifications/${profileId}`, {
    decision,
    reason,
  });
  return data;
}

export async function toggleAdminFeatured(profileId) {
  const { data } = await api.patch(`/admin/profiles/${profileId}/featured`);
  return data;
}

export async function adminRemoveProfilePhoto(profileId, photoUrl) {
  const { data } = await api.delete(`/admin/profiles/${profileId}/photo`, {
    data: { photoUrl },
  });
  return data;
}

export async function fetchAdminReports(status = '') {
  const { data } = await api.get('/admin/reports', {
    params: status ? { status } : {},
  });
  return data.data;
}

export async function resolveAdminReport(reportId, payload) {
  const { data } = await api.patch(`/admin/reports/${reportId}`, payload);
  return data;
}

export async function updateAdminPlan(code, payload) {
  const { data } = await api.put(`/admin/plans/${code}`, payload);
  return data;
}

export async function fetchAdminSubscriptions() {
  const { data } = await api.get('/admin/subscriptions');
  return data.data;
}
