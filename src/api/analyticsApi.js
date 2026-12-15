import apiClient from './client';

export const analyticsApi = {
  getDashboard: (params = {}) =>
    apiClient.get('/api/analytics', { params }).then((r) => r.data.data),
};
