import { httpClient } from '../../shared/api/httpClient.js';

export const analyticsApi = {
  getKnowledgeGaps: () => httpClient.get('/analytics/knowledge-gaps'),
  getContributions: () => httpClient.get('/analytics/contributions'),
  getRecommendations: () => httpClient.get('/recommendations'),
  getKnowledgeGraph: () => httpClient.get('/knowledge-graph')
};
