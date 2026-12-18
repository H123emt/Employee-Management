import api from './api';

export const recruitmentApi = {
  listJobs: (params) => api.get('/recruitment/jobs', { params }),
  createJob: (data) => api.post('/recruitment/jobs', data),
  updateJob: (id, data) => api.put(`/recruitment/jobs/${id}`, data),
  deleteJob: (id) => api.delete(`/recruitment/jobs/${id}`),
  listCandidates: (params) => api.get('/recruitment/candidates', { params }),
  createCandidate: (formData) =>
    api.post('/recruitment/candidates', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateCandidateStatus: (id, data) => api.put(`/recruitment/candidates/${id}/status`, data),
  listInterviews: (params) => api.get('/recruitment/interviews', { params }),
  scheduleInterview: (data) => api.post('/recruitment/interviews', data),
  updateInterview: (id, data) => api.put(`/recruitment/interviews/${id}`, data),
};
