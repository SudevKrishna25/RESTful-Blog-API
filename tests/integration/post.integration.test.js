/**
 * Post Integration Tests
 * Tests post CRUD endpoints against a real test database.
 */

const request = require('supertest');
const app = require('../../src/app');
const { prisma, cleanDatabase, createTestUser } = require('../setup');

describe('Post Endpoints', () => {
  let userToken;
  let adminToken;
  let userId;
  let adminId;
  let testPostId;

  beforeAll(async () => {
    await cleanDatabase();

    // Create a regular user
    const user = await createTestUser({
      username: 'postuser',
      email: 'postuser@test.com',
    });
    userToken = user.token;
    userId = user.user.id;

    // Create an admin user
    const admin = await createTestUser({
      username: 'postadmin',
      email: 'postadmin@test.com',
      role: 'ADMIN',
    });
    adminToken = admin.token;
    adminId = admin.user.id;
  });

  afterAll(async () => {
    await cleanDatabase();
    await prisma.$disconnect();
  });

  describe('POST /api/v1/posts', () => {
    it('should create a post when authenticated', async () => {
      const res = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Integration Test Post',
          content: 'This is the content of the integration test post, long enough to pass validation.',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Integration Test Post');
      expect(res.body.data.author).toBeDefined();
      testPostId = res.body.data.id;
    });

    it('should return 401 when not authenticated', async () => {
      const res = await request(app)
        .post('/api/v1/posts')
        .send({
          title: 'Unauthorized Post',
          content: 'This should fail since there is no bearer token provided.',
        });

      expect(res.status).toBe(401);
    });

    it('should return 400 for invalid data', async () => {
      const res = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'AB', // Too short
          content: 'Short',  // Too short
        });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/v1/posts', () => {
    it('should return paginated posts', async () => {
      const res = await request(app).get('/api/v1/posts');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.pagination).toBeDefined();
      expect(res.body.pagination.total).toBeGreaterThanOrEqual(1);
    });

    it('should support pagination parameters', async () => {
      const res = await request(app).get('/api/v1/posts?page=1&limit=5');

      expect(res.status).toBe(200);
      expect(res.body.pagination.limit).toBe(5);
    });

    it('should support search by title', async () => {
      const res = await request(app).get('/api/v1/posts?search=Integration');

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should return empty for non-matching search', async () => {
      const res = await request(app).get('/api/v1/posts?search=zzzznonexistent');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(0);
    });
  });

  describe('GET /api/v1/posts/:id', () => {
    it('should return a single post with comments', async () => {
      const res = await request(app).get(`/api/v1/posts/${testPostId}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(testPostId);
      expect(res.body.data).toHaveProperty('comments');
      expect(res.body.data).toHaveProperty('author');
    });

    it('should return 404 for non-existent post', async () => {
      const res = await request(app).get('/api/v1/posts/00000000-0000-0000-0000-000000000000');

      expect(res.status).toBe(404);
    });

    it('should return 400 for invalid UUID', async () => {
      const res = await request(app).get('/api/v1/posts/invalid-id');

      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/v1/posts/:id', () => {
    it('should update post when user is owner', async () => {
      const res = await request(app)
        .put(`/api/v1/posts/${testPostId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Updated Integration Test Post' });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Updated Integration Test Post');
    });

    it('should allow admin to update any post', async () => {
      const res = await request(app)
        .put(`/api/v1/posts/${testPostId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Admin Updated Post' });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Admin Updated Post');
    });

    it('should return 403 when non-owner tries to update', async () => {
      // Create another user
      const other = await createTestUser({
        username: 'otheruserpost',
        email: 'otherpost@test.com',
      });

      const res = await request(app)
        .put(`/api/v1/posts/${testPostId}`)
        .set('Authorization', `Bearer ${other.token}`)
        .send({ title: 'Unauthorized Update' });

      expect(res.status).toBe(403);
    });

    it('should return 401 when not authenticated', async () => {
      const res = await request(app)
        .put(`/api/v1/posts/${testPostId}`)
        .send({ title: 'No Auth' });

      expect(res.status).toBe(401);
    });
  });

  describe('DELETE /api/v1/posts/:id', () => {
    it('should return 403 when non-owner tries to delete', async () => {
      const other = await createTestUser({
        username: 'deleteother',
        email: 'deleteother@test.com',
      });

      const res = await request(app)
        .delete(`/api/v1/posts/${testPostId}`)
        .set('Authorization', `Bearer ${other.token}`);

      expect(res.status).toBe(403);
    });

    it('should delete post when user is owner', async () => {
      const res = await request(app)
        .delete(`/api/v1/posts/${testPostId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);

      // Verify deleted
      const check = await request(app).get(`/api/v1/posts/${testPostId}`);
      expect(check.status).toBe(404);
    });

    it('should return 404 when deleting non-existent post', async () => {
      const res = await request(app)
        .delete('/api/v1/posts/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(404);
    });
  });
});
