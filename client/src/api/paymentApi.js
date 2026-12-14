import api from './axios';

export const paymentApi = {
  createOrder: (bookingId) => api.post('/payments/order', { bookingId }),
  verify: (payload) => api.post('/payments/verify', payload),
  fail: (payload) => api.post('/payments/fail', payload),
};
