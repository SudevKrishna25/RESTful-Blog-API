/**
 * Post Service
 * Business logic for blog post operations.
 */

const postRepository = require('../repositories/post.repository');
const AppError = require('../utils/AppError');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');

class PostService {
  /**
   * Create a new post
   * @param {object} data - { title, content }
   * @param {string} authorId - ID of the authenticated user
   * @returns {Promise<object>}
   */
  async createPost(data, authorId) {
    return postRepository.create({
      title: data.title,
      content: data.content,
      author_id: authorId,
    });
  }

  /**
   * Get all posts with pagination and optional search
   * @param {object} query - { page?, limit?, search? }
   * @returns {Promise<{ posts: object[], pagination: object }>}
   */
  async getAllPosts(query) {
    const { skip, take, page, limit } = parsePagination(query);
    const search = query.search || '';

    const { posts, total } = await postRepository.findAll({ skip, take, search });
    const pagination = buildPaginationMeta(total, page, limit);

    return { posts, pagination };
  }

  /**
   * Get a single post by ID
   * @param {string} id
   * @returns {Promise<object>}
   */
  async getPostById(id) {
    const post = await postRepository.findById(id);

    if (!post) {
      throw AppError.notFound('Post not found.');
    }

    return post;
  }

  /**
   * Update a post (owner or admin only)
   * @param {string} id - Post ID
   * @param {object} data - { title?, content? }
   * @param {object} user - Authenticated user { id, role }
   * @returns {Promise<object>}
   */
  async updatePost(id, data, user) {
    const post = await postRepository.findById(id);

    if (!post) {
      throw AppError.notFound('Post not found.');
    }

    // Authorization: only owner or admin
    if (post.author_id !== user.id && user.role !== 'ADMIN') {
      throw AppError.forbidden('You are not authorized to update this post.');
    }

    return postRepository.update(id, data);
  }

  /**
   * Delete a post (owner or admin only)
   * @param {string} id - Post ID
   * @param {object} user - Authenticated user { id, role }
   * @returns {Promise<void>}
   */
  async deletePost(id, user) {
    const post = await postRepository.findById(id);

    if (!post) {
      throw AppError.notFound('Post not found.');
    }

    // Authorization: only owner or admin
    if (post.author_id !== user.id && user.role !== 'ADMIN') {
      throw AppError.forbidden('You are not authorized to delete this post.');
    }

    await postRepository.delete(id);
  }
}

module.exports = new PostService();
