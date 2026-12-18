import api from './api';

export const departmentApi = {
  list: (params) => api.get('/departments', { params }),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  remove: (id) => api.delete(`/departments/${id}`),
  listDesignations: (params) => api.get('/departments/designations/all', { params }),
  createDesignation: (data) => api.post('/departments/designations', data),
  updateDesignation: (id, data) => api.put(`/departments/designations/${id}`, data),
  removeDesignation: (id) => api.delete(`/departments/designations/${id}`),
};
