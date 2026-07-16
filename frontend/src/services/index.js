import api from './api';

export const authService = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const leadService = {
  list: (params) => api.get('/leads', { params }).then((r) => r.data),
  getById: (id) => api.get(`/leads/${id}`).then((r) => r.data),
  create: (payload) => api.post('/leads', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/leads/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/leads/${id}`).then((r) => r.data),
  addNote: (id, text) => api.post(`/leads/${id}/notes`, { text }).then((r) => r.data),
  deleteNote: (noteId) => api.delete(`/notes/${noteId}`).then((r) => r.data),
  exportCsv: async (params) => {
    const response = await api.get('/leads/export/csv', { params, responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `leads-export-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};

export const dashboardService = {
  stats: () => api.get('/dashboard/stats').then((r) => r.data),
};
