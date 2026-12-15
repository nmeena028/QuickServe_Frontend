import apiClient from './client';

export const tableApi = {
  list: (activeOnly = false) =>
    apiClient.get('/api/tables', { params: { activeOnly } }).then((r) => r.data.data),
  create: (payload) =>
    apiClient.post('/api/admin/tables', payload).then((r) => r.data.data),
  update: (id, payload) =>
    apiClient.put(`/api/admin/tables/${id}`, payload).then((r) => r.data.data),
  updateStatus: (id, status) =>
    apiClient.patch(`/api/tables/${id}/status`, { status }).then((r) => r.data.data),
  toggleActive: (id) =>
    apiClient.patch(`/api/admin/tables/${id}/toggle-active`).then((r) => r.data.data),
  remove: (id) =>
    apiClient.delete(`/api/admin/tables/${id}`).then((r) => r.data),
  regenerateQr: (id) =>
    apiClient.post(`/api/admin/tables/${id}/qr/regenerate`).then((r) => r.data.data),
  downloadQrBlob: (id) =>
    apiClient.get(`/api/admin/tables/${id}/qr/download`, { responseType: 'blob' }).then((r) => r.data),
};
