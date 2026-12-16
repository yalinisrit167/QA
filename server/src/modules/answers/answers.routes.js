import { Router } from 'express';
import { authenticate, optionalAuth } from '../../middleware/authMiddleware.js';
import { validate } from '../../middleware/validate.js';
import { createAnswerSchema, updateAnswerSchema } from './answers.validation.js';
import { answersController } from './answers.controller.js';

const router = Router();

router.get('/questions/:questionId/answers', optionalAuth, answersController.listByQuestion);
router.post('/questions/:questionId/answers', authenticate, validate(createAnswerSchema), answersController.createAnswer);
router.patch('/answers/:id', authenticate, validate(updateAnswerSchema), answersController.updateAnswer);
router.delete('/answers/:id', authenticate, answersController.deleteAnswer);
router.post('/answers/:id/accept', authenticate, answersController.acceptAnswer);

export default router;
