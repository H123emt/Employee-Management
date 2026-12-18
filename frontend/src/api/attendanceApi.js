import api from './api';

export const attendanceApi = {
  checkIn: (data) => api.post('/attendance/check-in', data),
  checkOut: () => api.post('/attendance/check-out'),
  getToday: () => api.get('/attendance/today'),
  list: (params) => api.get('/attendance', { params }),
  markManual: (data) => api.post('/attendance/manual', data),
  getMonthlyReport: (params) => api.get('/attendance/report', { params }),
};
