/**
 * Route Aggregator
 * Mounts all route modules under the API version prefix.
 */

const { Router } = require('express');
const authRoutes = require('./auth.routes');
const postRoutes = require('./post.routes');
const commentRoutes = require('./comment.routes');

const router = Router();

// Mount routes under /api/v1
router.use('/', authRoutes);        // /api/v1/register, /api/v1/login
router.use('/posts', postRoutes);   // /api/v1/posts
router.use('/comments', commentRoutes); // /api/v1/comments

module.exports = router;
