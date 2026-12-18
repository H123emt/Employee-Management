import api from './api';

export const leaveApi = {
  apply: (data) => api.post('/leaves', data),
  list: (params) => api.get('/leaves', { params }),
  getBalance: (params) => api.get('/leaves/balance', { params }),
  review: (id, data) => api.put(`/leaves/${id}/review`, data),
  cancel: (id) => api.put(`/leaves/${id}/cancel`),
  listHolidays: (params) => api.get('/leaves/holidays', { params }),
  createHoliday: (data) => api.post('/leaves/holidays', data),
  deleteHoliday: (id) => api.delete(`/leaves/holidays/${id}`),
};
