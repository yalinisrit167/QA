import { asyncHandler } from '../../shared/asyncHandler.js';
import { sendSuccess } from '../../shared/apiResponse.js';
import { votesService } from './votes.service.js';

export const votesController = {
  castVote: asyncHandler(async (req, res) => {
    const result = await votesService.castVote(req.params.id, req.user.id, req.body.value);
    return sendSuccess(res, {
      message: 'Vote recorded successfully',
      data: result
    });
  }),

  removeVote: asyncHandler(async (req, res) => {
    const result = await votesService.removeVote(req.params.id, req.user.id);
    return sendSuccess(res, {
      message: 'Vote removed successfully',
      data: result
    });
  })
};
