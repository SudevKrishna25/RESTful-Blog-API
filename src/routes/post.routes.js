/**
 * Post Routes
 * Defines blog post CRUD endpoints.
 */

const { Router } = require('express');
const postController = require('../controllers/post.controller');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createPostSchema,
  updatePostSchema,
  postIdParamSchema,
  postQuerySchema,
} = require('../validators/post.validator');

const router = Router();

/**
 * @swagger
 * /api/v1/posts:
 *   post:
 *     summary: Create a new blog post
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePostRequest'
 *           example:
 *             title: My First Blog Post
 *             content: This is the content of my first blog post. It must be at least 10 characters.
 *     responses:
 *       201:
 *         description: Post created successfully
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
 *                   $ref: '#/components/schemas/PostResponse'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', authenticate, validate(createPostSchema), postController.createPost);

/**
 * @swagger
 * /api/v1/posts:
 *   get:
 *     summary: Get all posts (paginated, searchable)
 *     tags: [Posts]
 *     parameters:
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
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in title and content
 *     responses:
 *       200:
 *         description: Posts retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse'
 */
router.get('/', validate(postQuerySchema, 'query'), postController.getAllPosts);

/**
 * @swagger
 * /api/v1/posts/{id}:
 *   get:
 *     summary: Get a single post by ID (includes comments)
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Post ID
 *     responses:
 *       200:
 *         description: Post retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/PostResponse'
 *       404:
 *         description: Post not found
 */
router.get('/:id', validate(postIdParamSchema, 'params'), postController.getPostById);

/**
 * @swagger
 * /api/v1/posts/{id}:
 *   put:
 *     summary: Update a post (owner or admin only)
 *     tags: [Posts]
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
 *             $ref: '#/components/schemas/UpdatePostRequest'
 *           example:
 *             title: Updated Title
 *             content: Updated content for the blog post, at least 10 characters long.
 *     responses:
 *       200:
 *         description: Post updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not owner/admin)
 *       404:
 *         description: Post not found
 */
router.put(
  '/:id',
  authenticate,
  validate(postIdParamSchema, 'params'),
  validate(updatePostSchema),
  postController.updatePost
);

/**
 * @swagger
 * /api/v1/posts/{id}:
 *   delete:
 *     summary: Delete a post (owner or admin only)
 *     tags: [Posts]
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
 *         description: Post deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not owner/admin)
 *       404:
 *         description: Post not found
 */
router.delete(
  '/:id',
  authenticate,
  validate(postIdParamSchema, 'params'),
  postController.deletePost
);

module.exports = router;
