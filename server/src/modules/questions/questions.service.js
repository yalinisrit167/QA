import { AppError } from '../../shared/AppError.js';
import { DOMAIN_EVENTS, emitDomainEvent } from '../../shared/eventBus.js';
import { extractPlainText, validateTiptapImages } from '../../shared/tiptapText.js';
import { tagsRepository } from '../tags/tags.repository.js';
import { questionsRepository } from './questions.repository.js';

function mapQuestionSummary(q) {
  return {
    id: q.id,
    title: q.title,
    content: q.content,
    plainText: q.plainText,
    viewCount: q.viewCount,
    acceptedAnswerId: q.acceptedAnswerId,
    hasAcceptedAnswer: Boolean(q.acceptedAnswerId),
    answerCount: q.answers?.length ?? 0,
    totalVotes: (q.answers || []).reduce((sum, a) => sum + a.voteScore, 0),
    author: q.author,
    tags: (q.tags || []).map((qt) => qt.tag),
    createdAt: q.createdAt,
    updatedAt: q.updatedAt
  };
}

export const questionsService = {
  async listQuestions({ page = 1, limit = 10, sort = 'newest', tag, q }) {
    const { items, total } = await questionsRepository.findMany({ page, limit, sort, tag, q });
    return {
      questions: items.map(mapQuestionSummary),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit))
      }
    };
  },

  async getQuestionById(id) {
    const question = await questionsRepository.findById(id);
    if (!question) {
      throw new AppError('Question not found', 404);
    }

    await questionsRepository.incrementViewCount(id);
    const tagIds = question.tags.map((qt) => qt.tag.id);
    const relatedRaw = await questionsRepository.findRelated(id, tagIds, 4);
    const relatedQuestions = relatedRaw.map((r) => ({
      id: r.id,
      title: r.title,
      hasAcceptedAnswer: Boolean(r.acceptedAnswerId),
      answerCount: r.answers.length,
      createdAt: r.createdAt
    }));

    return {
      ...mapQuestionSummary({ ...question, viewCount: question.viewCount + 1 }),
      relatedQuestions
    };
  },

  async createQuestion({ title, content, tags, authorId }) {
    if (!validateTiptapImages(content)) {
      throw new AppError('Embedded images must use valid http:// or https:// URLs', 400);
    }

    const plainText = extractPlainText(content);
    if (plainText.length < 15) {
      throw new AppError('Question description must contain at least 15 characters of text', 400);
    }

    const tagRecords = await tagsRepository.ensureTagsExist(tags);
    const tagIds = tagRecords.map((t) => t.id);

    const created = await questionsRepository.create({
      title,
      content,
      plainText,
      authorId,
      tagIds
    });

    emitDomainEvent(DOMAIN_EVENTS.QUESTION_CREATED, {
      questionId: created.id,
      authorId,
      title: created.title,
      tagIds
    });

    return mapQuestionSummary(created);
  },

  async updateQuestion(id, payload, user) {
    const existing = await questionsRepository.findById(id);
    if (!existing) {
      throw new AppError('Question not found', 404);
    }
    if (existing.authorId !== user.id && user.role !== 'ADMIN') {
      throw new AppError('You are not authorized to edit this question', 403);
    }

    let plainText;
    if (payload.content) {
      if (!validateTiptapImages(payload.content)) {
        throw new AppError('Embedded images must use valid http:// or https:// URLs', 400);
      }
      plainText = extractPlainText(payload.content);
      if (plainText.length < 15) {
        throw new AppError('Question description must contain at least 15 characters of text', 400);
      }
    }

    let tagIds;
    if (payload.tags) {
      const tagRecords = await tagsRepository.ensureTagsExist(payload.tags);
      tagIds = tagRecords.map((t) => t.id);
    }

    const updated = await questionsRepository.update(id, {
      title: payload.title,
      content: payload.content,
      plainText,
      tagIds
    });

    return mapQuestionSummary(updated);
  },

  async deleteQuestion(id, user) {
    const existing = await questionsRepository.findById(id);
    if (!existing) {
      throw new AppError('Question not found', 404);
    }
    if (existing.authorId !== user.id && user.role !== 'ADMIN') {
      throw new AppError('You are not authorized to delete this question', 403);
    }

    await questionsRepository.softDelete(id);
    return { id };
  }
};
