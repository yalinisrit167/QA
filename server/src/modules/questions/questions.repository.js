import { prisma } from '../../config/db.js';

const questionInclude = {
  author: {
    select: { id: true, name: true, avatarUrl: true, reputation: true }
  },
  tags: {
    include: {
      tag: { select: { id: true, name: true } }
    }
  },
  answers: {
    where: { isRemoved: false },
    select: { id: true, voteScore: true, isAccepted: true }
  }
};

export const questionsRepository = {
  async findMany({ page = 1, limit = 10, sort = 'newest', tag, q }) {
    const where = { isRemoved: false };

    if (q && q.trim()) {
      const search = q.trim();
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { plainText: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (tag && tag.trim()) {
      const trimmedTag = tag.trim().toLowerCase();
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmedTag);
      where.tags = {
        some: isUuid ? { tagId: trimmedTag } : { tag: { name: trimmedTag } }
      };
    }

    if (sort === 'unanswered') {
      where.answers = { none: { isRemoved: false } };
    }

    let orderBy = { createdAt: 'desc' };
    if (sort === 'oldest') {
      orderBy = { createdAt: 'asc' };
    }

    const skip = (page - 1) * limit;

    if (sort === 'votes') {
      const allMatching = await prisma.question.findMany({
        where,
        include: questionInclude
      });
      allMatching.sort((a, b) => {
        const votesA = a.answers.reduce((s, ans) => s + ans.voteScore, 0);
        const votesB = b.answers.reduce((s, ans) => s + ans.voteScore, 0);
        if (votesB !== votesA) return votesB - votesA;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      const total = allMatching.length;
      const items = allMatching.slice(skip, skip + limit);
      return { items, total };
    }

    const [items, total] = await Promise.all([
      prisma.question.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: questionInclude
      }),
      prisma.question.count({ where })
    ]);

    return { items, total };
  },

  async findById(id) {
    return prisma.question.findFirst({
      where: { id, isRemoved: false },
      include: questionInclude
    });
  },

  async incrementViewCount(id) {
    return prisma.question.update({
      where: { id },
      data: { viewCount: { increment: 1 } }
    });
  },

  async findRelated(questionId, tagIds, limit = 4) {
    if (!tagIds.length) return [];
    return prisma.question.findMany({
      where: {
        id: { not: questionId },
        isRemoved: false,
        tags: { some: { tagId: { in: tagIds } } }
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        acceptedAnswerId: true,
        createdAt: true,
        answers: {
          where: { isRemoved: false },
          select: { id: true }
        }
      }
    });
  },

  async create({ title, content, plainText, authorId, tagIds }) {
    return prisma.question.create({
      data: {
        title,
        content,
        plainText,
        authorId,
        tags: {
          create: tagIds.map((tagId) => ({ tagId }))
        }
      },
      include: questionInclude
    });
  },

  async update(id, { title, content, plainText, tagIds }) {
    return prisma.$transaction(async (tx) => {
      if (tagIds) {
        await tx.questionTag.deleteMany({ where: { questionId: id } });
      }
      return tx.question.update({
        where: { id },
        data: {
          ...(title !== undefined ? { title } : {}),
          ...(content !== undefined ? { content, plainText } : {}),
          ...(tagIds
            ? {
                tags: {
                  create: tagIds.map((tagId) => ({ tagId }))
                }
              }
            : {})
        },
        include: questionInclude
      });
    });
  },

  async softDelete(id) {
    return prisma.question.update({
      where: { id },
      data: { isRemoved: true }
    });
  }
};
