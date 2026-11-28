import { api } from './api.js';

export async function registerAccount(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data.data;
}

export async function loginAccount(payload) {
  const { data } = await api.post('/auth/login', payload);
  return data.data;
}

export async function logoutAccount() {
  const { data } = await api.post('/auth/logout');
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.data;
}

export async function sendOtpCode(channel) {
  const { data } = await api.post('/auth/send-otp', { channel });
  return data;
}

export async function verifyOtpCode(channel, otp) {
  const { data } = await api.post('/auth/verify-otp', { channel, otp });
  return data.data;
}

export async function requestPasswordReset(email) {
  const { data } = await api.post('/auth/forgot-password', { email });
  return data;
}

export async function confirmPasswordReset(payload) {
  const { data } = await api.post('/auth/reset-password', payload);
  return data;
}

export async function changeUserPassword(payload) {
  const { data } = await api.put('/auth/change-password', payload);
  return data.data;
}

export async function updateNotificationPrefs(payload) {
  const { data } = await api.put('/auth/notification-preferences', payload);
  return data.data;
}

export async function deleteUserAccount(password) {
  const { data } = await api.delete('/auth/account', { data: { password } });
  return data;
}
