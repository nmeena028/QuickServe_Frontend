import apiClient from './client';

export const restaurantApi = {
  getProfile: () =>
    apiClient.get('/api/restaurant/profile').then((r) => r.data.data),
  updateProfile: (payload) =>
    apiClient.put('/api/admin/restaurant', payload).then((r) => r.data.data),
  regenerateQr: () =>
    apiClient.post('/api/admin/restaurant/qr/regenerate').then((r) => r.data.data),
  downloadQrBlob: () =>
    apiClient.get('/api/admin/restaurant/qr/download', { responseType: 'blob' }).then((r) => r.data),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient
      .post('/api/uploads/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.data.url);
  },
};
