import apiClient from './client';

export const publicApi = {
  listRestaurants: () =>
    apiClient.get('/api/public/restaurants').then((r) => r.data.data),
  loadQrMenu: (qrToken) =>
    apiClient.get(`/api/public/qr/${qrToken}`).then((r) => r.data.data),
  getCart: (qrToken) =>
    apiClient.get(`/api/public/qr/${qrToken}/cart`).then((r) => r.data.data),
  addCartItem: (qrToken, payload) =>
    apiClient.post(`/api/public/qr/${qrToken}/cart/items`, payload).then((r) => r.data.data),
  updateCartItem: (qrToken, itemId, quantity) =>
    apiClient.put(`/api/public/qr/${qrToken}/cart/items/${itemId}`, { quantity }).then((r) => r.data.data),
  removeCartItem: (qrToken, itemId) =>
    apiClient.delete(`/api/public/qr/${qrToken}/cart/items/${itemId}`).then((r) => r.data.data),
  applyDiscount: (qrToken, discountCode) =>
    apiClient.post(`/api/public/qr/${qrToken}/cart/discount`, { discountCode }).then((r) => r.data.data),
  placeOrder: (qrToken, payload) =>
    apiClient.post(`/api/public/qr/${qrToken}/orders`, payload).then((r) => r.data.data),
  trackOrder: (orderNumber, token) =>
    apiClient.get(`/api/public/orders/${orderNumber}`, { params: { token } }).then((r) => r.data.data),
  getBill: (orderNumber, token) =>
    apiClient.get(`/api/public/orders/${orderNumber}/bill`, { params: { token } }).then((r) => r.data.data),
  guestHistory: () =>
    apiClient.get('/api/public/customers/orders').then((r) => r.data.data),
  initiateRazorpay: (orderNumber, token) =>
    apiClient.post(`/api/public/orders/${orderNumber}/payments/razorpay/initiate`, null, { params: { token } }).then((r) => r.data.data),
  verifyRazorpay: (token, payload) =>
    apiClient.post('/api/public/payments/razorpay/verify', payload, { params: { token } }).then((r) => r.data.data),
};
