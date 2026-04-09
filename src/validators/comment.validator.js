/**
 * Comment Validation Schemas
 * Zod schemas for comment creation and update endpoints.
 */

const { z } = require('zod');

const createCommentSchema = z.object({
  post_id: z
    .string({ required_error: 'Post ID is required' })
    .uuid('Invalid post ID format'),
  content: z
    .string({ required_error: 'Content is required' })
    .trim()
    .min(1, 'Content cannot be empty')
    .max(5000, 'Content must be at most 5000 characters'),
});

const updateCommentSchema = z.object({
  content: z
    .string({ required_error: 'Content is required' })
    .trim()
    .min(1, 'Content cannot be empty')
    .max(5000, 'Content must be at most 5000 characters'),
});

const commentIdParamSchema = z.object({
  id: z.string().uuid('Invalid comment ID format'),
});

const commentQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  post_id: z.string().uuid('Invalid post ID format').optional(),
});

module.exports = {
  createCommentSchema,
  updateCommentSchema,
  commentIdParamSchema,
  commentQuerySchema,
};
