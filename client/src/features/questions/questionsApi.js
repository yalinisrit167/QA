import { httpClient } from '../../shared/api/httpClient.js';

export const questionsApi = {
  list: (params = {}) => httpClient.get('/questions', { params }),
  search: (params = {}) => httpClient.get('/questions/search', { params }),
  getById: (id) => httpClient.get(`/questions/${id}`),
  create: (payload) => httpClient.post('/questions', payload),
  update: (id, payload) => httpClient.patch(`/questions/${id}`, payload),
  remove: (id) => httpClient.delete(`/questions/${id}`)
};
