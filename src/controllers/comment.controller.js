/**
 * Comment Controller
 * Handles HTTP requests for comment CRUD operations.
 */

const commentService = require('../services/comment.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/apiResponse');

class CommentController {
  /**
   * POST /comments
   * Create a new comment
   */
  createComment = catchAsync(async (req, res) => {
    const comment = await commentService.createComment(req.body, req.user.id);

    return ApiResponse.created(res, 'Comment created successfully.', comment);
  });

  /**
   * GET /comments
   * Get all comments, optionally filtered by post_id
   */
  getAllComments = catchAsync(async (req, res) => {
    const { comments, pagination } = await commentService.getAllComments(req.query);

    return ApiResponse.ok(res, 'Comments retrieved successfully.', comments, pagination);
  });

  /**
   * GET /comments/:id
   * Get a single comment by ID
   */
  getCommentById = catchAsync(async (req, res) => {
    const comment = await commentService.getCommentById(req.params.id);

    return ApiResponse.ok(res, 'Comment retrieved successfully.', comment);
  });

  /**
   * PUT /comments/:id
   * Update a comment
   */
  updateComment = catchAsync(async (req, res) => {
    const comment = await commentService.updateComment(req.params.id, req.body, req.user);

    return ApiResponse.ok(res, 'Comment updated successfully.', comment);
  });

  /**
   * DELETE /comments/:id
   * Delete a comment
   */
  deleteComment = catchAsync(async (req, res) => {
    await commentService.deleteComment(req.params.id, req.user);

    return ApiResponse.ok(res, 'Comment deleted successfully.');
  });
}

module.exports = new CommentController();
