import { z } from 'zod';

const tiptapContentSchema = z.object({
  type: z.literal('doc'),
  content: z.array(z.any()).min(1, 'Question body cannot be empty')
});

export const createQuestionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, 'Title must be at least 10 characters')
    .max(200, 'Title must be at most 200 characters'),
  content: tiptapContentSchema,
  tags: z
    .array(z.string().trim().min(2).max(32))
    .min(1, 'Select at least 1 tag')
    .max(5, 'You can attach at most 5 tags')
});

export const updateQuestionSchema = z
  .object({
    title: z.string().trim().min(10).max(200).optional(),
    content: tiptapContentSchema.optional(),
    tags: z.array(z.string().trim().min(2).max(32)).min(1).max(5).optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
  });
