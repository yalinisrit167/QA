import { AppError } from '../../shared/AppError.js';
import { tagsRepository } from './tags.repository.js';

export const tagsService = {
  async listTags({ q, popular, userId }) {
    return tagsRepository.findAll({
      search: q,
      popular: popular === 'true',
      userId
    });
  },

  async getTagQuestions(idOrSlug, { page = 1, limit = 10 }) {
    const tag = await tagsRepository.findByIdOrSlug(idOrSlug);
    if (!tag) {
      throw new AppError('Tag not found', 404);
    }

    const { items, total } = await tagsRepository.findQuestionsByTag(tag.id, { page, limit });
    const questions = items.map((q) => ({
      id: q.id,
      title: q.title,
      plainText: q.plainText,
      viewCount: q.viewCount,
      acceptedAnswerId: q.acceptedAnswerId,
      hasAcceptedAnswer: Boolean(q.acceptedAnswerId),
      answerCount: q.answers.length,
      totalVotes: q.answers.reduce((sum, a) => sum + a.voteScore, 0),
      author: q.author,
      tags: q.tags.map((qt) => qt.tag),
      createdAt: q.createdAt,
      updatedAt: q.updatedAt
    }));

    return {
      tag,
      questions,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit))
      }
    };
  },

  async createTag(payload) {
    return tagsRepository.create(payload);
  },

  async toggleFollow(tagId, userId) {
    const tag = await tagsRepository.findByIdOrSlug(tagId);
    if (!tag) {
      throw new AppError('Tag not found', 404);
    }
    const result = await tagsRepository.toggleFollow(tag.id, userId);
    return { tagId: tag.id, tagName: tag.name, ...result };
  }
};
