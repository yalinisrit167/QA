import { httpClient } from '../../shared/api/httpClient.js';

export const tagsApi = {
  list: (params = {}) => httpClient.get('/tags', { params }),
  getQuestions: (idOrSlug, params = {}) => httpClient.get(`/tags/${idOrSlug}/questions`, { params }),
  create: (payload) => httpClient.post('/tags', payload),
  toggleFollow: (id) => httpClient.post(`/tags/${id}/follow`)
};
