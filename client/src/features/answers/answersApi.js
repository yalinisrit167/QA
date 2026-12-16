import { httpClient } from '../../shared/api/httpClient.js';

export const answersApi = {
  listByQuestion: (questionId, params = {}) =>
    httpClient.get(`/questions/${questionId}/answers`, { params }),
  create: (questionId, payload) =>
    httpClient.post(`/questions/${questionId}/answers`, payload),
  update: (id, payload) => httpClient.patch(`/answers/${id}`, payload),
  remove: (id) => httpClient.delete(`/answers/${id}`),
  accept: (id) => httpClient.post(`/answers/${id}/accept`)
};
