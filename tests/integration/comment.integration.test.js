/**
 * Comment Integration Tests
 * Tests comment CRUD endpoints against a real test database.
 */

const request = require('supertest');
const app = require('../../src/app');
const { prisma, cleanDatabase, createTestUser, createTestPost } = require('../setup');

describe('Comment Endpoints', () => {
  let userToken;
  let adminToken;
  let userId;
  let testPostId;
  let testCommentId;

  beforeAll(async () => {
    await cleanDatabase();

    // Create user
    const user = await createTestUser({
      username: 'commentuser',
      email: 'commentuser@test.com',
    });
    userToken = user.token;
    userId = user.user.id;

    // Create admin
    const admin = await createTestUser({
      username: 'commentadmin',
      email: 'commentadmin@test.com',
      role: 'ADMIN',
    });
    adminToken = admin.token;

    // Create a post to comment on
    const post = await createTestPost(userId);
    testPostId = post.id;
  });

  afterAll(async () => {
    await cleanDatabase();
    await prisma.$disconnect();
  });

  describe('POST /api/v1/comments', () => {
    it('should create a comment when authenticated', async () => {
      const res = await request(app)
        .post('/api/v1/comments')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          post_id: testPostId,
          content: 'This is a great integration test post!',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.content).toBe('This is a great integration test post!');
      expect(res.body.data.post_id).toBe(testPostId);
      testCommentId = res.body.data.id;
    });

    it('should return 401 when not authenticated', async () => {
      const res = await request(app)
        .post('/api/v1/comments')
        .send({
          post_id: testPostId,
          content: 'Unauthorized comment',
        });

      expect(res.status).toBe(401);
    });

    it('should return 404 when post does not exist', async () => {
      const res = await request(app)
        .post('/api/v1/comments')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          post_id: '00000000-0000-0000-0000-000000000000',
          content: 'Comment on non-existent post',
        });

      expect(res.status).toBe(404);
    });

    it('should return 400 for empty content', async () => {
      const res = await request(app)
        .post('/api/v1/comments')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          post_id: testPostId,
          content: '',
        });

      expect(res.status).toBe(400);
    });

    it('should return 400 for missing post_id', async () => {
      const res = await request(app)
        .post('/api/v1/comments')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          content: 'Missing post_id',
        });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/v1/comments', () => {
    it('should return all comments when no filter applied', async () => {
      const res = await request(app).get('/api/v1/comments');

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.pagination).toBeDefined();
    });

    it('should filter comments by post_id', async () => {
      const res = await request(app).get(`/api/v1/comments?post_id=${testPostId}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      res.body.data.forEach((comment) => {
        expect(comment.post.id).toBe(testPostId);
      });
    });

    it('should support pagination', async () => {
      const res = await request(app).get('/api/v1/comments?page=1&limit=5');

      expect(res.status).toBe(200);
      expect(res.body.pagination.limit).toBe(5);
    });
  });

  describe('GET /api/v1/comments/:id', () => {
    it('should return a single comment', async () => {
      const res = await request(app).get(`/api/v1/comments/${testCommentId}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(testCommentId);
      expect(res.body.data).toHaveProperty('author');
      expect(res.body.data).toHaveProperty('post');
    });

    it('should return 404 for non-existent comment', async () => {
      const res = await request(app).get('/api/v1/comments/00000000-0000-0000-0000-000000000000');

      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/v1/comments/:id', () => {
    it('should update comment when user is owner', async () => {
      const res = await request(app)
        .put(`/api/v1/comments/${testCommentId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ content: 'Updated comment content' });

      expect(res.status).toBe(200);
      expect(res.body.data.content).toBe('Updated comment content');
    });

    it('should allow admin to update any comment', async () => {
      const res = await request(app)
        .put(`/api/v1/comments/${testCommentId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ content: 'Admin updated this comment' });

      expect(res.status).toBe(200);
    });

    it('should return 403 when non-owner tries to update', async () => {
      const other = await createTestUser({
        username: 'othercomment',
        email: 'othercomment@test.com',
      });

      const res = await request(app)
        .put(`/api/v1/comments/${testCommentId}`)
        .set('Authorization', `Bearer ${other.token}`)
        .send({ content: 'Unauthorized update' });

      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/v1/comments/:id', () => {
    it('should return 403 when non-owner tries to delete', async () => {
      const other = await createTestUser({
        username: 'delcomment',
        email: 'delcomment@test.com',
      });

      const res = await request(app)
        .delete(`/api/v1/comments/${testCommentId}`)
        .set('Authorization', `Bearer ${other.token}`);

      expect(res.status).toBe(403);
    });

    it('should delete comment when user is owner', async () => {
      const res = await request(app)
        .delete(`/api/v1/comments/${testCommentId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);

      // Verify deleted
      const check = await request(app).get(`/api/v1/comments/${testCommentId}`);
      expect(check.status).toBe(404);
    });
  });

  describe('Cascade Delete', () => {
    it('should delete comments when post is deleted', async () => {
      // Create a new post with comments
      const post = await createTestPost(userId, { title: 'Cascade Test Post' });
      
      // Add comments
      await request(app)
        .post('/api/v1/comments')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ post_id: post.id, content: 'Comment to be cascaded 1' });
      
      await request(app)
        .post('/api/v1/comments')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ post_id: post.id, content: 'Comment to be cascaded 2' });

      // Verify comments exist
      const beforeDelete = await request(app).get(`/api/v1/comments?post_id=${post.id}`);
      expect(beforeDelete.body.data.length).toBe(2);

      // Delete the post
      await request(app)
        .delete(`/api/v1/posts/${post.id}`)
        .set('Authorization', `Bearer ${userToken}`);

      // Verify comments are cascade deleted
      const afterDelete = await request(app).get(`/api/v1/comments?post_id=${post.id}`);
      expect(afterDelete.body.data.length).toBe(0);
    });
  });
});
