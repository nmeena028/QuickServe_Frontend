import apiClient from './client';

export const paymentApi = {
  list: (params = {}) =>
    apiClient.get('/api/payments', { params }).then((r) => r.data.data),
  recordCounterPayment: (payload) =>
    apiClient.post('/api/staff/payments/record', payload).then((r) => r.data.data),
  markFailed: (id, reason) =>
    apiClient.patch(`/api/staff/payments/${id}/fail`, { reason }).then((r) => r.data.data),
  refund: (id, payload) =>
    apiClient.post(`/api/admin/payments/${id}/refund`, payload).then((r) => r.data.data),
};
