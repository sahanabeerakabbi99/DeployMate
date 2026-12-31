import api from './api';

export const deploymentService = {
  getAll: async (filters = {}) => {
    const params = {};
    if (filters.search?.trim()) params.search = filters.search.trim();
    if (filters.status) params.status = filters.status;
    if (filters.environment) params.environment = filters.environment;

    const { data } = await api.get('/deployments', { params });
    return data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/deployments/${id}`);
    return data;
  },

  create: async (payload) => {
    const { data } = await api.post('/deployments', payload);
    return data;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/deployments/${id}`, payload);
    return data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/deployments/${id}`);
    return data;
  },
};
