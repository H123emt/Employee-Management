import api from './api';

export const roleApi = {
  getPermissions: () => api.get('/roles/permissions'),
  list: () => api.get('/roles'),
  create: (data) => api.post('/roles', data),
  update: (id, data) => api.put(`/roles/${id}`, data),
  remove: (id) => api.delete(`/roles/${id}`),
};
