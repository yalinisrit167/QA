import { Router } from 'express';
import { optionalAuth } from '../../middleware/authMiddleware.js';
import { analyticsController } from './analytics.controller.js';

const router = Router();

router.get('/analytics/knowledge-gaps', analyticsController.getKnowledgeGaps);
router.get('/analytics/contributions', analyticsController.getContributions);
router.get('/recommendations', optionalAuth, analyticsController.getRecommendations);
router.get('/knowledge-graph', analyticsController.getKnowledgeGraph);

export default router;
