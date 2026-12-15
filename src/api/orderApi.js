import apiClient from './client';

export const orderApi = {
  list: (params = {}) =>
    apiClient.get('/api/orders', { params }).then((r) => r.data.data),
  getPendingCounterPayments: () =>
    apiClient.get('/api/staff/pending-payments').then((r) => r.data.data),
  getById: (id) =>
    apiClient.get(`/api/orders/${id}`).then((r) => r.data.data),
  getByTable: (tableId, activeOnly = false) =>
    apiClient.get(`/api/orders/table/${tableId}`, { params: { activeOnly } }).then((r) => r.data.data),
  createManual: (payload) =>
    apiClient.post('/api/staff/orders', payload).then((r) => r.data.data),
  updateStatus: (id, payload) =>
    apiClient.patch(`/api/orders/${id}/status`, payload).then((r) => r.data.data),
  getReadyOrders: (params = {}) =>
    apiClient.get('/api/staff/orders/ready', { params }).then((r) => r.data.data),
  markServed: (id) =>
    apiClient.post(`/api/staff/orders/${id}/serve`).then((r) => r.data.data),
  markCompleted: (id) =>
    apiClient.post(`/api/staff/orders/${id}/complete`).then((r) => r.data.data),
  generateBill: (id) =>
    apiClient.get(`/api/orders/${id}/bill`).then((r) => r.data.data),
};
