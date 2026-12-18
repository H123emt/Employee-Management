import api from './api';

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
  getReports: (params) => api.get('/dashboard/reports', { params }),
  getSettings: () => api.get('/dashboard/settings'),
  updateSettings: (data) => api.put('/dashboard/settings', data),
  getAuditLogs: (params) => api.get('/dashboard/audit-logs', { params }),
};
