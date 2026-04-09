/**
 * Post Repository
 * Data access layer for Post model operations.
 */

const prisma = require('../config/database');

class PostRepository {
  /**
   * Create a new post
   * @param {object} data - { title, content, author_id }
   * @returns {Promise<object>}
   */
  async create(data) {
    return prisma.post.create({
      data,
      include: {
        author: {
          select: { id: true, username: true, email: true, role: true },
        },
      },
    });
  }

  /**
   * Find all posts with pagination and optional search
   * @param {object} options - { skip, take, search }
   * @returns {Promise<{ posts: object[], total: number }>}
   */
  async findAll({ skip = 0, take = 10, search = '' }) {
    const where = search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { content: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        skip,
        take,
        orderBy: { created_at: 'desc' },
        include: {
          author: {
            select: { id: true, username: true, email: true, role: true },
          },
          _count: {
            select: { comments: true },
          },
        },
      }),
      prisma.post.count({ where }),
    ]);

    return { posts, total };
  }

  /**
   * Find a single post by ID with author and comments
   * @param {string} id
   * @returns {Promise<object|null>}
   */
  async findById(id) {
    return prisma.post.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, username: true, email: true, role: true },
        },
        comments: {
          orderBy: { created_at: 'desc' },
          include: {
            author: {
              select: { id: true, username: true, email: true, role: true },
            },
          },
        },
      },
    });
  }

  /**
   * Update a post
   * @param {string} id
   * @param {object} data - { title?, content? }
   * @returns {Promise<object>}
   */
  async update(id, data) {
    return prisma.post.update({
      where: { id },
      data,
      include: {
        author: {
          select: { id: true, username: true, email: true, role: true },
        },
      },
    });
  }

  /**
   * Delete a post (cascade deletes comments)
   * @param {string} id
   * @returns {Promise<object>}
   */
  async delete(id) {
    return prisma.post.delete({
      where: { id },
    });
  }
}

module.exports = new PostRepository();
