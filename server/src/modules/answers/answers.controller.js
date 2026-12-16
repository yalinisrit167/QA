import { asyncHandler } from '../../shared/asyncHandler.js';
import { sendSuccess } from '../../shared/apiResponse.js';
import { answersService } from './answers.service.js';

export const answersController = {
  listByQuestion: asyncHandler(async (req, res) => {
    const sort = req.query.sort === 'newest' ? 'newest' : 'votes';
    const answers = await answersService.listByQuestion(req.params.questionId, {
      sort,
      currentUserId: req.user?.id || null
    });
    return sendSuccess(res, {
      message: 'Answers fetched successfully',
      data: answers
    });
  }),

  createAnswer: asyncHandler(async (req, res) => {
    const answer = await answersService.createAnswer(req.params.questionId, req.body, req.user);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Answer posted successfully',
      data: answer
    });
  }),

  updateAnswer: asyncHandler(async (req, res) => {
    const answer = await answersService.updateAnswer(req.params.id, req.body, req.user);
    return sendSuccess(res, {
      message: 'Answer updated successfully',
      data: answer
    });
  }),

  deleteAnswer: asyncHandler(async (req, res) => {
    const result = await answersService.deleteAnswer(req.params.id, req.user);
    return sendSuccess(res, {
      message: 'Answer deleted successfully',
      data: result
    });
  }),

  acceptAnswer: asyncHandler(async (req, res) => {
    const answer = await answersService.acceptAnswer(req.params.id, req.user);
    return sendSuccess(res, {
      message: 'Answer accepted as best solution',
      data: answer
    });
  })
};
