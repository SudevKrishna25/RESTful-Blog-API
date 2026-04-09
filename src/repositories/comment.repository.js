/**
 * Comment Repository
 * Data access layer for Comment model operations.
 */

const prisma = require('../config/database');

class CommentRepository {
  /**
   * Create a new comment
   * @param {object} data - { post_id, content, author_id }
   * @returns {Promise<object>}
   */
  async create(data) {
    return prisma.comment.create({
      data,
      include: {
        author: {
          select: { id: true, username: true, email: true, role: true },
        },
        post: {
          select: { id: true, title: true },
        },
      },
    });
  }

  /**
   * Find all comments with pagination, optionally filtered by post_id
   * @param {object} options - { skip, take, post_id? }
   * @returns {Promise<{ comments: object[], total: number }>}
   */
  async findAll({ skip = 0, take = 10, post_id = null }) {
    const where = post_id ? { post_id } : {};

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where,
        skip,
        take,
        orderBy: { created_at: 'desc' },
        include: {
          author: {
            select: { id: true, username: true, email: true, role: true },
          },
          post: {
            select: { id: true, title: true },
          },
        },
      }),
      prisma.comment.count({ where }),
    ]);

    return { comments, total };
  }

  /**
   * Find a single comment by ID
   * @param {string} id
   * @returns {Promise<object|null>}
   */
  async findById(id) {
    return prisma.comment.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, username: true, email: true, role: true },
        },
        post: {
          select: { id: true, title: true },
        },
      },
    });
  }

  /**
   * Update a comment
   * @param {string} id
   * @param {object} data - { content }
   * @returns {Promise<object>}
   */
  async update(id, data) {
    return prisma.comment.update({
      where: { id },
      data,
      include: {
        author: {
          select: { id: true, username: true, email: true, role: true },
        },
        post: {
          select: { id: true, title: true },
        },
      },
    });
  }

  /**
   * Delete a comment
   * @param {string} id
   * @returns {Promise<object>}
   */
  async delete(id) {
    return prisma.comment.delete({
      where: { id },
    });
  }
}

module.exports = new CommentRepository();
