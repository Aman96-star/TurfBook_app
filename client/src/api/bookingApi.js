import api from './axios';

export const bookingApi = {
  availability: (turfId, date) => api.get('/bookings/availability', { params: { turfId, date } }),
  create: (payload) => api.post('/bookings', payload),
  mine: () => api.get('/bookings/mine'),
  get: (id) => api.get(`/bookings/${id}`),
  cancel: (id) => api.patch(`/bookings/${id}/cancel`),
};
