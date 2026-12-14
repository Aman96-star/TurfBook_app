import api from './axios';

export const reviewApi = {
  forTurf: (turfId) => api.get(`/reviews/turf/${turfId}`),
  create: (payload) => api.post('/reviews', payload),
};
