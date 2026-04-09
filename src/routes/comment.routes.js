/**
 * Comment Routes
 * Defines comment CRUD endpoints.
 */

const { Router } = require('express');
const commentController = require('../controllers/comment.controller');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createCommentSchema,
  updateCommentSchema,
  commentIdParamSchema,
  commentQuerySchema,
} = require('../validators/comment.validator');

const router = Router();

/**
 * @swagger
 * /api/v1/comments:
 *   post:
 *     summary: Create a new comment on a post
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCommentRequest'
 *           example:
 *             post_id: "550e8400-e29b-41d4-a716-446655440000"
 *             content: "Great post! Very informative."
 *     responses:
 *       201:
 *         description: Comment created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/CommentResponse'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Post not found
 */
router.post('/', authenticate, validate(createCommentSchema), commentController.createComment);

/**
 * @swagger
 * /api/v1/comments:
 *   get:
 *     summary: Get all comments (optionally filter by post_id, paginated)
 *     tags: [Comments]
 *     parameters:
 *       - in: query
 *         name: post_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter comments by post ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page (max 100)
 *     responses:
 *       200:
 *         description: Comments retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse'
 */
router.get('/', validate(commentQuerySchema, 'query'), commentController.getAllComments);

/**
 * @swagger
 * /api/v1/comments/{id}:
 *   get:
 *     summary: Get a single comment by ID
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Comment ID
 *     responses:
 *       200:
 *         description: Comment retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/CommentResponse'
 *       404:
 *         description: Comment not found
 */
router.get('/:id', validate(commentIdParamSchema, 'params'), commentController.getCommentById);

/**
 * @swagger
 * /api/v1/comments/{id}:
 *   put:
 *     summary: Update a comment (owner or admin only)
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCommentRequest'
 *           example:
 *             content: "Updated comment content."
 *     responses:
 *       200:
 *         description: Comment updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not owner/admin)
 *       404:
 *         description: Comment not found
 */
router.put(
  '/:id',
  authenticate,
  validate(commentIdParamSchema, 'params'),
  validate(updateCommentSchema),
  commentController.updateComment
);

/**
 * @swagger
 * /api/v1/comments/{id}:
 *   delete:
 *     summary: Delete a comment (owner or admin only)
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Comment deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not owner/admin)
 *       404:
 *         description: Comment not found
 */
router.delete(
  '/:id',
  authenticate,
  validate(commentIdParamSchema, 'params'),
  commentController.deleteComment
);

module.exports = router;
