import apiClient from './client';

export const customerApi = {
  list: (params = {}) =>
    apiClient.get('/api/customers', { params }).then((r) => r.data.data),
  getOrders: (id) =>
    apiClient.get(`/api/customers/${id}/orders`).then((r) => r.data.data),
};
