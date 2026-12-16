import { prisma } from '../../config/db.js';

export const tagsRepository = {
  async findAll({ search, popular, userId }) {
    const where = search
      ? { name: { contains: search.toLowerCase(), mode: 'insensitive' } }
      : {};

    const tags = await prisma.tag.findMany({
      where,
      include: {
        _count: {
          select: {
            questions: { where: { question: { isRemoved: false } } },
            followers: true
          }
        },
        ...(userId
          ? {
              followers: {
                where: { userId },
                select: { userId: true }
              }
            }
          : {})
      },
      orderBy: popular
        ? { questions: { _count: 'desc' } }
        : { name: 'asc' }
    });

    return tags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      description: tag.description,
      questionCount: tag._count.questions,
      followerCount: tag._count.followers,
      isFollowed: userId ? (tag.followers?.length ?? 0) > 0 : false,
      createdAt: tag.createdAt
    }));
  },

  async findByIdOrSlug(idOrSlug) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
    return prisma.tag.findFirst({
      where: isUuid ? { id: idOrSlug } : { name: idOrSlug.toLowerCase() }
    });
  },

  async findQuestionsByTag(tagId, { page = 1, limit = 10 }) {
    const skip = (page - 1) * limit;
    const where = {
      isRemoved: false,
      tags: { some: { tagId } }
    };

    const [items, total] = await Promise.all([
      prisma.question.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          author: { select: { id: true, name: true, avatarUrl: true, reputation: true } },
          tags: { include: { tag: { select: { id: true, name: true } } } },
          answers: {
            where: { isRemoved: false },
            select: { id: true, voteScore: true, isAccepted: true }
          }
        }
      }),
      prisma.question.count({ where })
    ]);

    return { items, total };
  },

  async create({ name, description }) {
    return prisma.tag.upsert({
      where: { name: name.toLowerCase() },
      update: description ? { description } : {},
      create: { name: name.toLowerCase(), description }
    });
  },

  async ensureTagsExist(tagNames) {
    const uniqueNames = [...new Set(tagNames.map((t) => t.trim().toLowerCase()).filter(Boolean))];
    const records = await Promise.all(
      uniqueNames.map((name) =>
        prisma.tag.upsert({
          where: { name },
          update: {},
          create: { name }
        })
      )
    );
    return records;
  },

  async toggleFollow(tagId, userId) {
    const existing = await prisma.followedTag.findUnique({
      where: { userId_tagId: { userId, tagId } }
    });

    if (existing) {
      await prisma.followedTag.delete({
        where: { userId_tagId: { userId, tagId } }
      });
      return { followed: false };
    }

    await prisma.followedTag.create({
      data: { userId, tagId }
    });
    return { followed: true };
  }
};
