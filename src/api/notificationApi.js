import apiClient from './client';

export const notificationApi = {
  list: (params = {}) =>
    apiClient.get('/api/notifications', { params }).then((r) => r.data.data),
  unreadCount: () =>
    apiClient.get('/api/notifications/unread-count').then((r) => r.data.data.unreadCount),
  markRead: (id) =>
    apiClient.patch(`/api/notifications/${id}/read`).then((r) => r.data.data),
  markAllRead: () =>
    apiClient.post('/api/notifications/read-all').then((r) => r.data.data),
};
