import { AppError } from '../../shared/AppError.js';
import { DOMAIN_EVENTS, emitDomainEvent } from '../../shared/eventBus.js';
import { extractPlainText, validateTiptapImages } from '../../shared/tiptapText.js';
import { questionsRepository } from '../questions/questions.repository.js';
import { answersRepository } from './answers.repository.js';

export const answersService = {
  async listByQuestion(questionId, { sort = 'votes', currentUserId = null }) {
    const answers = await answersRepository.findByQuestionId(questionId, { sort, currentUserId });
    if (answers === null) {
      throw new AppError('Question not found', 404);
    }
    return answers;
  },

  async createAnswer(questionId, { content, references }, user) {
    const question = await questionsRepository.findById(questionId);
    if (!question) {
      throw new AppError('Question not found', 404);
    }

    if (!validateTiptapImages(content)) {
      throw new AppError('Embedded images must use valid http:// or https:// URLs', 400);
    }

    const plainText = extractPlainText(content);
    if (plainText.length < 10) {
      throw new AppError('Answer must contain at least 10 characters of text', 400);
    }

    const created = await answersRepository.create({
      questionId,
      authorId: user.id,
      content,
      plainText,
      references: references || []
    });

    emitDomainEvent(DOMAIN_EVENTS.ANSWER_CREATED, {
      questionId,
      answerId: created.id,
      questionAuthorId: question.author.id,
      answerAuthorId: user.id,
      questionTitle: question.title
    });

    return {
      ...created,
      userVote: 0,
      authorTopicContributions: 1
    };
  },

  async updateAnswer(id, payload, user) {
    const existing = await answersRepository.findById(id);
    if (!existing || existing.question.isRemoved) {
      throw new AppError('Answer not found', 404);
    }
    if (existing.authorId !== user.id && user.role !== 'ADMIN') {
      throw new AppError('You are not authorized to edit this answer', 403);
    }

    const data = {};
    if (payload.content) {
      if (!validateTiptapImages(payload.content)) {
        throw new AppError('Embedded images must use valid http:// or https:// URLs', 400);
      }
      const plainText = extractPlainText(payload.content);
      if (plainText.length < 10) {
        throw new AppError('Answer must contain at least 10 characters of text', 400);
      }
      data.content = payload.content;
      data.plainText = plainText;
    }

    if (payload.references !== undefined) {
      data.references = payload.references;
    }

    return answersRepository.update(id, data);
  },

  async deleteAnswer(id, user) {
    const existing = await answersRepository.findById(id);
    if (!existing) {
      throw new AppError('Answer not found', 404);
    }
    if (existing.authorId !== user.id && user.role !== 'ADMIN') {
      throw new AppError('You are not authorized to delete this answer', 403);
    }

    await answersRepository.softDelete(existing);
    return { id };
  },

  async acceptAnswer(id, user) {
    const existing = await answersRepository.findById(id);
    if (!existing || existing.question.isRemoved) {
      throw new AppError('Answer not found', 404);
    }
    if (existing.question.authorId !== user.id) {
      throw new AppError('Only the question author can accept an answer', 403);
    }

    const accepted = await answersRepository.acceptAnswer(existing);

    emitDomainEvent(DOMAIN_EVENTS.ANSWER_ACCEPTED, {
      questionId: existing.questionId,
      answerId: existing.id,
      questionAuthorId: existing.question.authorId,
      answerAuthorId: existing.authorId,
      tagIds: existing.question.tags.map((t) => t.tagId)
    });

    return accepted;
  }
};
