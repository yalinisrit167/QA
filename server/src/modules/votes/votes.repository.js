import { prisma } from '../../config/db.js';

export const votesRepository = {
  async findAnswer(answerId) {
    return prisma.answer.findFirst({
      where: { id: answerId, isRemoved: false },
      select: { id: true, authorId: true, voteScore: true, questionId: true }
    });
  },

  async findUserVote(answerId, userId) {
    return prisma.vote.findUnique({
      where: { answerId_userId: { answerId, userId } }
    });
  },

  async upsertVote({ answerId, userId, value, delta }) {
    return prisma.$transaction(async (tx) => {
      await tx.vote.upsert({
        where: { answerId_userId: { answerId, userId } },
        update: { value },
        create: { answerId, userId, value }
      });

      const updatedAnswer = await tx.answer.update({
        where: { id: answerId },
        data: { voteScore: { increment: delta } },
        select: { id: true, voteScore: true }
      });

      return updatedAnswer;
    });
  },

  async removeVote({ answerId, userId, delta }) {
    return prisma.$transaction(async (tx) => {
      await tx.vote.delete({
        where: { answerId_userId: { answerId, userId } }
      });

      const updatedAnswer = await tx.answer.update({
        where: { id: answerId },
        data: { voteScore: { increment: delta } },
        select: { id: true, voteScore: true }
      });

      return updatedAnswer;
    });
  }
};
