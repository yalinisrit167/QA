import { prisma } from '../../config/db.js';

export const analyticsRepository = {
  async getTagQuestionStats() {
    return prisma.tag.findMany({
      include: {
        questions: {
          where: { question: { isRemoved: false } },
          include: {
            question: {
              select: {
                id: true,
                title: true,
                createdAt: true,
                acceptedAnswerId: true,
                answers: {
                  where: { isRemoved: false },
                  select: { id: true, createdAt: true }
                }
              }
            }
          }
        }
      }
    });
  },

  async getRecentActivityCounts() {
    const [totalQuestions, unansweredQuestions, totalAnswers, acceptedQuestions] = await Promise.all([
      prisma.question.count({ where: { isRemoved: false } }),
      prisma.question.count({ where: { isRemoved: false, answers: { none: { isRemoved: false } } } }),
      prisma.answer.count({ where: { isRemoved: false } }),
      prisma.question.count({ where: { isRemoved: false, acceptedAnswerId: { not: null } } })
    ]);

    return {
      totalQuestions,
      unansweredQuestions,
      totalAnswers,
      acceptedQuestions
    };
  },

  async getFollowedTagIds(userId) {
    if (!userId) return [];
    const rows = await prisma.followedTag.findMany({
      where: { userId },
      select: { tagId: true }
    });
    return rows.map((r) => r.tagId);
  },

  async getRecommendedQuestions({ followedTagIds, userId }) {
    const questions = await prisma.question.findMany({
      where: {
        isRemoved: false,
        ...(userId ? { authorId: { not: userId } } : {})
      },
      take: 30,
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true, reputation: true } },
        tags: { include: { tag: { select: { id: true, name: true } } } },
        answers: { where: { isRemoved: false }, select: { id: true, voteScore: true } }
      }
    });

    return { questions, followedTagIds };
  },

  async getTopTopicContributors(limit = 5) {
    return prisma.user.findMany({
      where: { status: 'ACTIVE' },
      take: limit,
      orderBy: { reputation: 'desc' },
      select: {
        id: true,
        name: true,
        avatarUrl: true,
        reputation: true,
        _count: {
          select: {
            answers: { where: { isRemoved: false } },
            questions: { where: { isRemoved: false } }
          }
        }
      }
    });
  },

  async getGraphData() {
    const [tags, questions] = await Promise.all([
      prisma.tag.findMany({
        take: 15,
        include: {
          _count: { select: { questions: { where: { question: { isRemoved: false } } } } }
        }
      }),
      prisma.question.findMany({
        where: { isRemoved: false },
        take: 25,
        orderBy: { createdAt: 'desc' },
        include: {
          author: { select: { id: true, name: true, reputation: true } },
          tags: { include: { tag: { select: { id: true, name: true } } } },
          answers: {
            where: { isRemoved: false },
            include: {
              author: { select: { id: true, name: true, reputation: true } }
            }
          }
        }
      })
    ]);

    return { tags, questions };
  }
};
