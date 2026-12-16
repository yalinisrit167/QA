import { prisma } from '../../config/db.js';

export const answersRepository = {
  async findByQuestionId(questionId, { sort = 'votes', currentUserId = null }) {
    const question = await prisma.question.findFirst({
      where: { id: questionId, isRemoved: false },
      select: { id: true, tags: { select: { tagId: true } } }
    });
    if (!question) return null;

    const tagIds = question.tags.map((t) => t.tagId);

    const answers = await prisma.answer.findMany({
      where: { questionId, isRemoved: false },
      include: {
        author: {
          select: { id: true, name: true, avatarUrl: true, reputation: true }
        },
        ...(currentUserId
          ? {
              votes: {
                where: { userId: currentUserId },
                select: { value: true }
              }
            }
          : {})
      },
      orderBy:
        sort === 'newest'
          ? [{ isAccepted: 'desc' }, { createdAt: 'desc' }]
          : [{ isAccepted: 'desc' }, { voteScore: 'desc' }, { createdAt: 'asc' }]
    });

    // Compute topic contribution counts for each answer author across this question's tags
    const authorIds = [...new Set(answers.map((a) => a.authorId))];
    const topicCounts = {};
    if (authorIds.length > 0 && tagIds.length > 0) {
      const grouped = await prisma.answer.groupBy({
        by: ['authorId'],
        where: {
          authorId: { in: authorIds },
          isRemoved: false,
          question: {
            isRemoved: false,
            tags: { some: { tagId: { in: tagIds } } }
          }
        },
        _count: { id: true }
      });
      for (const row of grouped) {
        topicCounts[row.authorId] = row._count.id;
      }
    }

    return answers.map((ans) => ({
      id: ans.id,
      questionId: ans.questionId,
      content: ans.content,
      plainText: ans.plainText,
      isAccepted: ans.isAccepted,
      voteScore: ans.voteScore,
      userVote: currentUserId ? (ans.votes?.[0]?.value ?? 0) : 0,
      references: ans.references || [],
      author: ans.author,
      authorTopicContributions: topicCounts[ans.authorId] || 0,
      createdAt: ans.createdAt,
      updatedAt: ans.updatedAt
    }));
  },

  async findById(id) {
    return prisma.answer.findFirst({
      where: { id, isRemoved: false },
      include: {
        question: {
          select: {
            id: true,
            authorId: true,
            title: true,
            acceptedAnswerId: true,
            isRemoved: true,
            tags: { select: { tagId: true } }
          }
        },
        author: {
          select: { id: true, name: true, avatarUrl: true, reputation: true }
        }
      }
    });
  },

  async create({ questionId, authorId, content, plainText, references }) {
    return prisma.answer.create({
      data: {
        questionId,
        authorId,
        content,
        plainText,
        references
      },
      include: {
        author: {
          select: { id: true, name: true, avatarUrl: true, reputation: true }
        }
      }
    });
  },

  async update(id, data) {
    return prisma.answer.update({
      where: { id },
      data,
      include: {
        author: {
          select: { id: true, name: true, avatarUrl: true, reputation: true }
        }
      }
    });
  },

  async softDelete(answer) {
    return prisma.$transaction(async (tx) => {
      await tx.answer.update({
        where: { id: answer.id },
        data: { isRemoved: true, isAccepted: false }
      });

      if (answer.question.acceptedAnswerId === answer.id) {
        await tx.question.update({
          where: { id: answer.questionId },
          data: { acceptedAnswerId: null }
        });
      }
    });
  },

  async acceptAnswer(answer) {
    return prisma.$transaction(async (tx) => {
      await tx.answer.updateMany({
        where: { questionId: answer.questionId, isAccepted: true },
        data: { isAccepted: false }
      });

      const accepted = await tx.answer.update({
        where: { id: answer.id },
        data: { isAccepted: true },
        include: {
          author: {
            select: { id: true, name: true, avatarUrl: true, reputation: true }
          }
        }
      });

      await tx.question.update({
        where: { id: answer.questionId },
        data: { acceptedAnswerId: answer.id }
      });

      return accepted;
    });
  }
};
