/**
 * Post Controller
 * Handles HTTP requests for blog post CRUD operations.
 */

const postService = require('../services/post.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/apiResponse');

class PostController {
  /**
   * POST /posts
   * Create a new blog post
   */
  createPost = catchAsync(async (req, res) => {
    const post = await postService.createPost(req.body, req.user.id);

    return ApiResponse.created(res, 'Post created successfully.', post);
  });

  /**
   * GET /posts
   * Get all posts with pagination and search
   */
  getAllPosts = catchAsync(async (req, res) => {
    const { posts, pagination } = await postService.getAllPosts(req.query);

    return ApiResponse.ok(res, 'Posts retrieved successfully.', posts, pagination);
  });

  /**
   * GET /posts/:id
   * Get a single post by ID
   */
  getPostById = catchAsync(async (req, res) => {
    const post = await postService.getPostById(req.params.id);

    return ApiResponse.ok(res, 'Post retrieved successfully.', post);
  });

  /**
   * PUT /posts/:id
   * Update a post
   */
  updatePost = catchAsync(async (req, res) => {
    const post = await postService.updatePost(req.params.id, req.body, req.user);

    return ApiResponse.ok(res, 'Post updated successfully.', post);
  });

  /**
   * DELETE /posts/:id
   * Delete a post
   */
  deletePost = catchAsync(async (req, res) => {
    await postService.deletePost(req.params.id, req.user);

    return ApiResponse.ok(res, 'Post deleted successfully.');
  });
}

module.exports = new PostController();
