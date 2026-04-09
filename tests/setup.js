/**
 * Test Setup
 * Utilities and helpers for the test suite.
 */

const prisma = require('../src/config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../src/config/env');

/**
 * Clean all tables in the test database
 */
async function cleanDatabase() {
  await prisma.comment.deleteMany({});
  await prisma.post.deleteMany({});
  await prisma.user.deleteMany({});
}

/**
 * Create a test user and return user + JWT token
 * @param {object} overrides - Override default user properties
 * @returns {Promise<{ user: object, token: string }>}
 */
async function createTestUser(overrides = {}) {
  const password = overrides.password || 'testPassword123';
  const password_hash = await bcrypt.hash(password, 4); // Fewer rounds for speed

  const user = await prisma.user.create({
    data: {
      username: overrides.username || `testuser_${Date.now()}`,
      email: overrides.email || `test_${Date.now()}@example.com`,
      password_hash,
      role: overrides.role || 'USER',
    },
  });

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  return { user, token, password };
}

/**
 * Create a test post
 * @param {string} authorId
 * @param {object} overrides
 * @returns {Promise<object>}
 */
async function createTestPost(authorId, overrides = {}) {
  return prisma.post.create({
    data: {
      title: overrides.title || `Test Post ${Date.now()}`,
      content: overrides.content || 'This is test content for a blog post, at least 10 characters.',
      author_id: authorId,
    },
  });
}

/**
 * Create a test comment
 * @param {string} postId
 * @param {string} authorId
 * @param {object} overrides
 * @returns {Promise<object>}
 */
async function createTestComment(postId, authorId, overrides = {}) {
  return prisma.comment.create({
    data: {
      post_id: postId,
      content: overrides.content || 'This is a test comment.',
      author_id: authorId,
    },
  });
}

module.exports = {
  prisma,
  cleanDatabase,
  createTestUser,
  createTestPost,
  createTestComment,
};
