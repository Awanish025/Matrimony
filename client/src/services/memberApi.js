import { api } from './api.js';

export async function fetchMyProfile() {
  const { data } = await api.get('/profile/me');
  return data.data;
}

export async function saveProfileStep(step, payload) {
  const { data } = await api.put(`/profile/me/step/${step}`, payload);
  return data.data;
}

export async function uploadMyPhoto(file, setAsPrimary = false) {
  const formData = new FormData();
  formData.append('photo', file);
  formData.append('setAsPrimary', String(setAsPrimary));
  const { data } = await api.post('/profile/me/photos', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
}

export async function setPrimaryProfilePhoto(photoUrl) {
  const { data } = await api.put('/profile/me/photos/primary', { photoUrl });
  return data.data;
}

export async function deleteMyProfilePhoto(photoUrl) {
  const { data } = await api.delete('/profile/me/photos', { data: { photoUrl } });
  return data.data;
}

export async function updateMyPrivacy(payload) {
  const { data } = await api.put('/profile/me/privacy', payload);
  return data.data;
}

export async function submitVerificationRequest(documentNote) {
  const { data } = await api.post('/profile/me/request-verification', { documentNote });
  return data.data;
}

export async function fetchUserDashboard() {
  const { data } = await api.get('/profile/dashboard');
  return data.data;
}

// Interests
export async function sendProfileInterest(targetProfileId, message = '') {
  const { data } = await api.post('/interests', { targetProfileId, message });
  return data;
}

export async function respondInterestRequest(interestId, action) {
  const { data } = await api.patch(`/interests/${interestId}/respond`, { action });
  return data;
}

export async function withdrawInterestRequest(interestId) {
  const { data } = await api.patch(`/interests/${interestId}/withdraw`);
  return data;
}

export async function fetchReceivedInterests(status = '') {
  const { data } = await api.get('/interests/received', {
    params: status ? { status } : {},
  });
  return data.data;
}

export async function fetchSentInterests(status = '') {
  const { data } = await api.get('/interests/sent', {
    params: status ? { status } : {},
  });
  return data.data;
}

// Shortlists
export async function toggleServerShortlist(targetProfileId) {
  const { data } = await api.post('/shortlists/toggle', { targetProfileId });
  return data;
}

export async function fetchMyShortlists() {
  const { data } = await api.get('/shortlists');
  return data.data;
}

export async function fetchWhoShortlistedMe() {
  const { data } = await api.get('/shortlists/who-shortlisted-me');
  return data.data;
}

// Messaging & Safety
export async function fetchConversations() {
  const { data } = await api.get('/messages/conversations');
  return data.data;
}

export async function fetchConversationMessages(conversationId) {
  const { data } = await api.get(`/messages/conversations/${conversationId}`);
  return data.data;
}

export async function sendChatMessage(recipientUserId, content) {
  const { data } = await api.post('/messages/send', { recipientUserId, content });
  return data.data;
}

export async function blockMember(targetUserId, reason = '') {
  const { data } = await api.post('/messages/block', { targetUserId, reason });
  return data;
}

export async function unblockMember(targetUserId) {
  const { data } = await api.delete(`/messages/block/${targetUserId}`);
  return data;
}

export async function fetchBlockedMembers() {
  const { data } = await api.get('/messages/blocks');
  return data.data;
}

export async function submitModerationReport(payload) {
  const { data } = await api.post('/messages/report', payload);
  return data;
}

// Notifications
export async function fetchNotifications() {
  const { data } = await api.get('/notifications');
  return data.data;
}

export async function markNotificationAsRead(id) {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data.data;
}

export async function markAllNotificationsAsRead() {
  const { data } = await api.patch('/notifications/read-all');
  return data;
}

// Subscriptions
export async function fetchMySubscription() {
  const { data } = await api.get('/subscriptions/my');
  return data.data;
}

export async function createSubscriptionOrder(planCode) {
  const { data } = await api.post('/subscriptions/create-order', { planCode });
  return data.data;
}

export async function verifySubscriptionOrder(payload) {
  const { data } = await api.post('/subscriptions/verify', payload);
  return data;
}
