/**
 * Comment Service
 * Business logic for comment operations.
 */

const commentRepository = require('../repositories/comment.repository');
const postRepository = require('../repositories/post.repository');
const AppError = require('../utils/AppError');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');

class CommentService {
  /**
   * Create a new comment
   * @param {object} data - { post_id, content }
   * @param {string} authorId - ID of the authenticated user
   * @returns {Promise<object>}
   */
  async createComment(data, authorId) {
    // Verify post exists
    const post = await postRepository.findById(data.post_id);
    if (!post) {
      throw AppError.notFound('Post not found. Cannot add comment to non-existent post.');
    }

    return commentRepository.create({
      post_id: data.post_id,
      content: data.content,
      author_id: authorId,
    });
  }

  /**
   * Get all comments with pagination, optionally filtered by post_id
   * @param {object} query - { page?, limit?, post_id? }
   * @returns {Promise<{ comments: object[], pagination: object }>}
   */
  async getAllComments(query) {
    const { skip, take, page, limit } = parsePagination(query);
    const post_id = query.post_id || null;

    const { comments, total } = await commentRepository.findAll({ skip, take, post_id });
    const pagination = buildPaginationMeta(total, page, limit);

    return { comments, pagination };
  }

  /**
   * Get a single comment by ID
   * @param {string} id
   * @returns {Promise<object>}
   */
  async getCommentById(id) {
    const comment = await commentRepository.findById(id);

    if (!comment) {
      throw AppError.notFound('Comment not found.');
    }

    return comment;
  }

  /**
   * Update a comment (owner or admin only)
   * @param {string} id - Comment ID
   * @param {object} data - { content }
   * @param {object} user - Authenticated user { id, role }
   * @returns {Promise<object>}
   */
  async updateComment(id, data, user) {
    const comment = await commentRepository.findById(id);

    if (!comment) {
      throw AppError.notFound('Comment not found.');
    }

    // Authorization: only owner or admin
    if (comment.author_id !== user.id && user.role !== 'ADMIN') {
      throw AppError.forbidden('You are not authorized to update this comment.');
    }

    return commentRepository.update(id, { content: data.content });
  }

  /**
   * Delete a comment (owner or admin only)
   * @param {string} id - Comment ID
   * @param {object} user - Authenticated user { id, role }
   * @returns {Promise<void>}
   */
  async deleteComment(id, user) {
    const comment = await commentRepository.findById(id);

    if (!comment) {
      throw AppError.notFound('Comment not found.');
    }

    // Authorization: only owner or admin
    if (comment.author_id !== user.id && user.role !== 'ADMIN') {
      throw AppError.forbidden('You are not authorized to delete this comment.');
    }

    await commentRepository.delete(id);
  }
}

module.exports = new CommentService();
