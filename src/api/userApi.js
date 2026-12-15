import apiClient from './client';

export const userApi = {
  list: (params = {}) =>
    apiClient.get('/api/admin/users', { params }).then((r) => r.data.data),
  create: (payload) =>
    apiClient.post('/api/admin/users', payload).then((r) => r.data.data),
  update: (id, payload) =>
    apiClient.put(`/api/admin/users/${id}`, payload).then((r) => r.data.data),
  toggleActive: (id) =>
    apiClient.patch(`/api/admin/users/${id}/toggle-active`).then((r) => r.data.data),
};
