import api from './axios';

export const turfApi = {
  list: (params) => api.get('/turfs', { params }),
  get: (id) => api.get(`/turfs/${id}`),
  mine: () => api.get('/turfs/mine'),
  create: (payload) => api.post('/turfs', payload),
  update: (id, payload) => api.put(`/turfs/${id}`, payload),
  remove: (id) => api.delete(`/turfs/${id}`),
};
