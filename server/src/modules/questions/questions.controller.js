import { asyncHandler } from '../../shared/asyncHandler.js';
import { sendSuccess } from '../../shared/apiResponse.js';
import { questionsService } from './questions.service.js';

export const questionsController = {
  listQuestions: asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const sort = ['newest', 'oldest', 'votes', 'unanswered'].includes(req.query.sort)
      ? req.query.sort
      : 'newest';

    const result = await questionsService.listQuestions({
      page,
      limit,
      sort,
      tag: req.query.tag,
      q: req.query.q
    });

    return sendSuccess(res, {
      message: 'Questions fetched successfully',
      data: result.questions,
      meta: result.meta
    });
  }),

  getQuestionById: asyncHandler(async (req, res) => {
    const question = await questionsService.getQuestionById(req.params.id);
    return sendSuccess(res, {
      message: 'Question fetched successfully',
      data: question
    });
  }),

  createQuestion: asyncHandler(async (req, res) => {
    const question = await questionsService.createQuestion({
      ...req.body,
      authorId: req.user.id
    });
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Question created successfully',
      data: question
    });
  }),

  updateQuestion: asyncHandler(async (req, res) => {
    const question = await questionsService.updateQuestion(req.params.id, req.body, req.user);
    return sendSuccess(res, {
      message: 'Question updated successfully',
      data: question
    });
  }),

  deleteQuestion: asyncHandler(async (req, res) => {
    const result = await questionsService.deleteQuestion(req.params.id, req.user);
    return sendSuccess(res, {
      message: 'Question deleted successfully',
      data: result
    });
  })
};
