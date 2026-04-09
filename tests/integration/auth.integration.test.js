/**
 * Auth Integration Tests
 * Tests authentication endpoints against a real test database.
 */

const request = require('supertest');
const app = require('../../src/app');
const { prisma, cleanDatabase } = require('../setup');

describe('Auth Endpoints', () => {
  beforeAll(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await cleanDatabase();
    await prisma.$disconnect();
  });

  describe('POST /api/v1/register', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app)
        .post('/api/v1/register')
        .send({
          username: 'integrationuser',
          email: 'integration@test.com',
          password: 'password123',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data.user).toHaveProperty('id');
      expect(res.body.data.user.username).toBe('integrationuser');
      expect(res.body.data.user.email).toBe('integration@test.com');
      expect(res.body.data.user.role).toBe('USER');
      expect(res.body.data.user).not.toHaveProperty('password_hash');
    });

    it('should return 409 for duplicate email', async () => {
      const res = await request(app)
        .post('/api/v1/register')
        .send({
          username: 'anotheruser',
          email: 'integration@test.com',
          password: 'password123',
        });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('should return 409 for duplicate username', async () => {
      const res = await request(app)
        .post('/api/v1/register')
        .send({
          username: 'integrationuser',
          email: 'another@test.com',
          password: 'password123',
        });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid email format', async () => {
      const res = await request(app)
        .post('/api/v1/register')
        .send({
          username: 'validuser',
          email: 'not-an-email',
          password: 'password123',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should return 400 for short password', async () => {
      const res = await request(app)
        .post('/api/v1/register')
        .send({
          username: 'validuser',
          email: 'valid@test.com',
          password: '12345',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should return 400 for missing fields', async () => {
      const res = await request(app)
        .post('/api/v1/register')
        .send({});

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/v1/login', () => {
    it('should login successfully with valid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/login')
        .send({
          email: 'integration@test.com',
          password: 'password123',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data.user.email).toBe('integration@test.com');
    });

    it('should return 401 for wrong password', async () => {
      const res = await request(app)
        .post('/api/v1/login')
        .send({
          email: 'integration@test.com',
          password: 'wrongpassword',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should return 401 for non-existent email', async () => {
      const res = await request(app)
        .post('/api/v1/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'password123',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid email format', async () => {
      const res = await request(app)
        .post('/api/v1/login')
        .send({
          email: 'invalid',
          password: 'password123',
        });

      expect(res.status).toBe(400);
    });
  });

  describe('Non-versioned routes', () => {
    it('should support POST /register', async () => {
      const res = await request(app)
        .post('/register')
        .send({
          username: 'flatrouteuser',
          email: 'flatroute@test.com',
          password: 'password123',
        });

      expect(res.status).toBe(201);
    });

    it('should support POST /login', async () => {
      const res = await request(app)
        .post('/login')
        .send({
          email: 'flatroute@test.com',
          password: 'password123',
        });

      expect(res.status).toBe(200);
    });
  });
});
