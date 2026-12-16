import { Router } from 'express';
import { authenticate, optionalAuth } from '../../middleware/authMiddleware.js';
import { validate } from '../../middleware/validate.js';
import { createQuestionSchema, updateQuestionSchema } from './questions.validation.js';
import { questionsController } from './questions.controller.js';

const router = Router();

router.get('/search', optionalAuth, questionsController.listQuestions);
router.get('/', optionalAuth, questionsController.listQuestions);
router.post('/', authenticate, validate(createQuestionSchema), questionsController.createQuestion);
router.get('/:id', optionalAuth, questionsController.getQuestionById);
router.patch('/:id', authenticate, validate(updateQuestionSchema), questionsController.updateQuestion);
router.delete('/:id', authenticate, questionsController.deleteQuestion);

export default router;
