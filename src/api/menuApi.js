import apiClient from './client';

export const menuApi = {
  list: (params = {}) =>
    apiClient.get('/api/products', { params }).then((r) => r.data.data),
  create: (payload) =>
    apiClient.post('/api/admin/products', payload).then((r) => r.data.data),
  update: (id, payload) =>
    apiClient.put(`/api/admin/products/${id}`, payload).then((r) => r.data.data),
  toggleAvailability: (id) =>
    apiClient.patch(`/api/admin/products/${id}/availability`).then((r) => r.data.data),
  remove: (id) =>
    apiClient.delete(`/api/admin/products/${id}`).then((r) => r.data),
};
