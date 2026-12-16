import { asyncHandler } from '../../shared/asyncHandler.js';
import { sendSuccess } from '../../shared/apiResponse.js';
import { analyticsService } from './analytics.service.js';

export const analyticsController = {
  getKnowledgeGaps: asyncHandler(async (_req, res) => {
    const data = await analyticsService.getKnowledgeGaps();
    return sendSuccess(res, {
      message: 'Knowledge gap analytics fetched successfully',
      data
    });
  }),

  getContributions: asyncHandler(async (_req, res) => {
    const data = await analyticsService.getContributions();
    return sendSuccess(res, {
      message: 'Contribution analytics fetched successfully',
      data
    });
  }),

  getRecommendations: asyncHandler(async (req, res) => {
    const data = await analyticsService.getRecommendations(req.user?.id || null);
    return sendSuccess(res, {
      message: 'Recommendations fetched successfully',
      data
    });
  }),

  getKnowledgeGraph: asyncHandler(async (_req, res) => {
    const data = await analyticsService.getKnowledgeGraph();
    return sendSuccess(res, {
      message: 'Knowledge contribution graph fetched successfully',
      data
    });
  })
};
