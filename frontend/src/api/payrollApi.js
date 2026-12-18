import api from './api';

export const payrollApi = {
  getStructures: () => api.get('/payroll/structures'),
  upsertStructure: (data) => api.post('/payroll/structures', data),
  list: (params) => api.get('/payroll', { params }),
  generate: (data) => api.post('/payroll/generate', data),
  markPaid: (id) => api.put(`/payroll/${id}/pay`),
  downloadPayslip: (id) => api.get(`/payroll/${id}/payslip`, { responseType: 'blob' }),
};
