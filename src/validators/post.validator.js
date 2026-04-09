/**
 * Post Validation Schemas
 * Zod schemas for post creation and update endpoints.
 */

const { z } = require('zod');

const createPostSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(255, 'Title must be at most 255 characters'),
  content: z
    .string({ required_error: 'Content is required' })
    .trim()
    .min(10, 'Content must be at least 10 characters'),
});

const updatePostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(255, 'Title must be at most 255 characters')
    .optional(),
  content: z
    .string()
    .trim()
    .min(10, 'Content must be at least 10 characters')
    .optional(),
}).refine((data) => data.title || data.content, {
  message: 'At least one field (title or content) must be provided',
});

const postIdParamSchema = z.object({
  id: z.string().uuid('Invalid post ID format'),
});

const postQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  search: z.string().trim().optional().default(''),
});

module.exports = { createPostSchema, updatePostSchema, postIdParamSchema, postQuerySchema };
