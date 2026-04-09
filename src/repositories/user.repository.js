/**
 * User Repository
 * Data access layer for User model operations.
 */

const prisma = require('../config/database');

class UserRepository {
  /**
   * Create a new user
   * @param {object} data - { username, email, password_hash, role? }
   * @returns {Promise<object>} Created user (without password_hash)
   */
  async create(data) {
    return prisma.user.create({
      data,
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        created_at: true,
      },
    });
  }

  /**
   * Find user by email (includes password_hash for auth)
   * @param {string} email
   * @returns {Promise<object|null>}
   */
  async findByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  /**
   * Find user by username
   * @param {string} username
   * @returns {Promise<object|null>}
   */
  async findByUsername(username) {
    return prisma.user.findUnique({
      where: { username },
    });
  }

  /**
   * Find user by ID (excludes password_hash)
   * @param {string} id
   * @returns {Promise<object|null>}
   */
  async findById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        created_at: true,
      },
    });
  }
}

module.exports = new UserRepository();
