import { AppError } from '../../shared/AppError.js';
import { DOMAIN_EVENTS, emitDomainEvent } from '../../shared/eventBus.js';
import { votesRepository } from './votes.repository.js';

export const votesService = {
  async castVote(answerId, userId, value) {
    const answer = await votesRepository.findAnswer(answerId);
    if (!answer) {
      throw new AppError('Answer not found', 404);
    }

    if (answer.authorId === userId) {
      throw new AppError('You cannot vote on your own answer', 400);
    }

    const existing = await votesRepository.findUserVote(answerId, userId);
    if (existing && existing.value === value) {
      throw new AppError('You have already cast this vote on the answer', 400);
    }

    const previousValue = existing ? existing.value : 0;
    const delta = value - previousValue;

    const updated = await votesRepository.upsertVote({
      answerId,
      userId,
      value,
      delta
    });

    emitDomainEvent(DOMAIN_EVENTS.ANSWER_VOTED, {
      answerId,
      voterId: userId,
      answerAuthorId: answer.authorId,
      value,
      previousValue
    });

    return {
      answerId: updated.id,
      voteScore: updated.voteScore,
      userVote: value
    };
  },

  async removeVote(answerId, userId) {
    const answer = await votesRepository.findAnswer(answerId);
    if (!answer) {
      throw new AppError('Answer not found', 404);
    }

    const existing = await votesRepository.findUserVote(answerId, userId);
    if (!existing) {
      throw new AppError('No existing vote found to remove', 404);
    }

    const delta = -existing.value;
    const updated = await votesRepository.removeVote({
      answerId,
      userId,
      delta
    });

    emitDomainEvent(DOMAIN_EVENTS.ANSWER_VOTED, {
      answerId,
      voterId: userId,
      answerAuthorId: answer.authorId,
      value: 0,
      previousValue: existing.value
    });

    return {
      answerId: updated.id,
      voteScore: updated.voteScore,
      userVote: 0
    };
  }
};
