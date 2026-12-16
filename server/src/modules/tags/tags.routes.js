import { Router } from 'express';
import { authenticate, optionalAuth } from '../../middleware/authMiddleware.js';
import { validate } from '../../middleware/validate.js';
import { createTagSchema } from './tags.validation.js';
import { tagsController } from './tags.controller.js';

const router = Router();

router.get('/', optionalAuth, tagsController.listTags);
router.get('/:id/questions', optionalAuth, tagsController.getTagQuestions);
router.post('/', authenticate, validate(createTagSchema), tagsController.createTag);
router.post('/:id/follow', authenticate, tagsController.toggleFollow);

export default router;
