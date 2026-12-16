import { httpClient } from '../../shared/api/httpClient.js';

export const votesApi = {
  vote: (answerId, value) => httpClient.post(`/answers/${answerId}/vote`, { value }),
  removeVote: (answerId) => httpClient.delete(`/answers/${answerId}/vote`)
};
