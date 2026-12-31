import api from './api';

export const incidentService = {
  getAll: async (filters = {}) => {
    const params = {};
    if (filters.search?.trim()) params.search = filters.search.trim();
    if (filters.status) params.status = filters.status;
    if (filters.severity) params.severity = filters.severity;
    if (filters.relatedDeployment) params.relatedDeployment = filters.relatedDeployment;

    const { data } = await api.get('/incidents', { params });
    return data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/incidents/${id}`);
    return data;
  },

  create: async (payload) => {
    const { data } = await api.post('/incidents', payload);
    return data;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/incidents/${id}`, payload);
    return data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/incidents/${id}`);
    return data;
  },
};
