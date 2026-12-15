import apiClient from './client';

export const inventoryApi = {
  listIngredients: () =>
    apiClient.get('/api/inventory/ingredients').then((r) => r.data.data),
  listLowStock: () =>
    apiClient.get('/api/inventory/ingredients/low-stock').then((r) => r.data.data),
  createIngredient: (payload) =>
    apiClient.post('/api/inventory/ingredients', payload).then((r) => r.data.data),
  updateIngredient: (id, payload) =>
    apiClient.put(`/api/inventory/ingredients/${id}`, payload).then((r) => r.data.data),
  adjustStock: (id, payload) =>
    apiClient.post(`/api/inventory/ingredients/${id}/adjust`, payload).then((r) => r.data.data),
  listTransactions: (params = {}) =>
    apiClient.get('/api/inventory/transactions', { params }).then((r) => r.data.data),
};
