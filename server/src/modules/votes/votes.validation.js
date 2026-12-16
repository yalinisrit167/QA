import { z } from 'zod';

export const voteSchema = z.object({
  value: z.union([z.literal(1), z.literal(-1)], {
    errorMap: () => ({ message: 'Vote value must be 1 (upvote) or -1 (downvote)' })
  })
});
