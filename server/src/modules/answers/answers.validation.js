import { z } from 'zod';

const tiptapContentSchema = z.object({
  type: z.literal('doc'),
  content: z.array(z.any()).min(1, 'Answer body cannot be empty')
});

const referenceUrlSchema = z
  .string()
  .trim()
  .url('Each reference must be a valid URL')
  .refine((u) => u.startsWith('http://') || u.startsWith('https://'), 'References must use http:// or https://');

export const createAnswerSchema = z.object({
  content: tiptapContentSchema,
  references: z.array(referenceUrlSchema).max(5).optional().default([])
});

export const updateAnswerSchema = z
  .object({
    content: tiptapContentSchema.optional(),
    references: z.array(referenceUrlSchema).max(5).optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
  });
