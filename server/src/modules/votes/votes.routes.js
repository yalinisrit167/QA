import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware.js';
import { validate } from '../../middleware/validate.js';
import { voteSchema } from './votes.validation.js';
import { votesController } from './votes.controller.js';

const router = Router();

router.post('/answers/:id/vote', authenticate, validate(voteSchema), votesController.castVote);
router.delete('/answers/:id/vote', authenticate, votesController.removeVote);

export default router;
