import apiClient from './client';

export const reservationApi = {
  list: (params = {}) =>
    apiClient.get('/api/reservations', { params }).then((r) => r.data.data),
  create: (payload) =>
    apiClient.post('/api/reservations', payload).then((r) => r.data.data),
  update: (id, payload) =>
    apiClient.put(`/api/reservations/${id}`, payload).then((r) => r.data.data),
  updateStatus: (id, status) =>
    apiClient.patch(`/api/reservations/${id}/status`, { status }).then((r) => r.data.data),
};
