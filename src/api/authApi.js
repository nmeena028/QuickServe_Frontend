import apiClient from './client';

export const authApi = {
  login: (email, password) =>
    apiClient.post('/api/auth/login', { email, password }).then((r) => r.data.data),
  logout: (refreshToken) =>
    apiClient.post('/api/auth/logout', { refreshToken }).then((r) => r.data),
  forgotPassword: (email) =>
    apiClient.post('/api/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (token, newPassword) =>
    apiClient.post('/api/auth/reset-password', { token, newPassword }).then((r) => r.data),
  getProfile: () =>
    apiClient.get('/api/auth/me').then((r) => r.data.data),
  updateProfile: (payload) =>
    apiClient.put('/api/auth/me', payload).then((r) => r.data.data),
  changePassword: (payload) =>
    apiClient.post('/api/auth/change-password', payload).then((r) => r.data),
};
