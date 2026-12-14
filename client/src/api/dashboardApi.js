import api from './axios';

export const dashboardApi = {
  ownerSummary: () => api.get('/dashboard/owner/summary'),
  ownerBookings: () => api.get('/dashboard/owner/bookings'),
  turfStats: (turfId) => api.get(`/turfs/${turfId}/stats`),
  adminSummary: () => api.get('/admin/summary'),
  adminUsers: () => api.get('/admin/users'),
  setUserStatus: (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive }),
  adminTurfs: () => api.get('/admin/turfs'),
  setTurfStatus: (id, status) => api.patch(`/admin/turfs/${id}/status`, { status }),
};
