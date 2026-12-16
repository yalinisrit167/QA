import { z } from 'zod';

export const createTagSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Tag name must be at least 2 characters')
    .max(32, 'Tag name must be at most 32 characters')
    .regex(/^[a-z0-9-]+$/i, 'Tag name can only contain letters, numbers, and hyphens')
    .transform((v) => v.toLowerCase()),
  description: z.string().trim().max(240).optional()
});
