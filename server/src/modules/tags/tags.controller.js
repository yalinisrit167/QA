import { asyncHandler } from '../../shared/asyncHandler.js';
import { sendSuccess } from '../../shared/apiResponse.js';
import { tagsService } from './tags.service.js';

export const tagsController = {
  listTags: asyncHandler(async (req, res) => {
    const tags = await tagsService.listTags({
      q: req.query.q,
      popular: req.query.popular,
      userId: req.user?.id
    });
    return sendSuccess(res, { message: 'Tags fetched successfully', data: tags });
  }),

  getTagQuestions: asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const result = await tagsService.getTagQuestions(req.params.id, { page, limit });
    return sendSuccess(res, {
      message: 'Tag questions fetched successfully',
      data: { tag: result.tag, questions: result.questions },
      meta: result.meta
    });
  }),

  createTag: asyncHandler(async (req, res) => {
    const tag = await tagsService.createTag(req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Tag created successfully',
      data: tag
    });
  }),

  toggleFollow: asyncHandler(async (req, res) => {
    const result = await tagsService.toggleFollow(req.params.id, req.user.id);
    return sendSuccess(res, {
      message: result.followed ? 'Tag followed' : 'Tag unfollowed',
      data: result
    });
  })
};
