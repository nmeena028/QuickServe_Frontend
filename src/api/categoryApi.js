import apiClient from './client';

export const categoryApi = {
  list: (activeOnly = false) =>
    apiClient.get('/api/categories', { params: { activeOnly } }).then((r) => r.data.data),
  create: (payload) =>
    apiClient.post('/api/admin/categories', payload).then((r) => r.data.data),
  update: (id, payload) =>
    apiClient.put(`/api/admin/categories/${id}`, payload).then((r) => r.data.data),
  toggleActive: (id) =>
    apiClient.patch(`/api/admin/categories/${id}/toggle-active`).then((r) => r.data.data),
  remove: (id) =>
    apiClient.delete(`/api/admin/categories/${id}`).then((r) => r.data),
};
