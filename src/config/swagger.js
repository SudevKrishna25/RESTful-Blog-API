/**
 * Swagger / OpenAPI Configuration
 */

const swaggerJsdoc = require('swagger-jsdoc');
const env = require('./env');

const swaggerDefinition = {
  openapi: '3.0.3',
  info: {
    title: 'InnoBYTES Blog API',
    version: '1.0.0',
    description:
      'A production-grade RESTful Blog Application API with JWT authentication, role-based authorization, blog post and comment CRUD, pagination, and search.',
    contact: {
      name: 'API Support',
      email: 'support@innobytes.dev',
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}`,
      description: 'Development server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT token obtained from POST /api/v1/login',
      },
    },
    schemas: {
      // ─── User ──────────────────────────────────────
      UserResponse: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          username: { type: 'string' },
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ['USER', 'ADMIN'] },
          created_at: { type: 'string', format: 'date-time' },
        },
      },
      RegisterRequest: {
        type: 'object',
        required: ['username', 'email', 'password'],
        properties: {
          username: { type: 'string', minLength: 3, maxLength: 50 },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          message: { type: 'string' },
          data: {
            type: 'object',
            properties: {
              user: { $ref: '#/components/schemas/UserResponse' },
              token: { type: 'string' },
            },
          },
        },
      },
      // ─── Post ──────────────────────────────────────
      PostResponse: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          title: { type: 'string' },
          content: { type: 'string' },
          author_id: { type: 'string', format: 'uuid' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
          author: { $ref: '#/components/schemas/UserResponse' },
        },
      },
      CreatePostRequest: {
        type: 'object',
        required: ['title', 'content'],
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 255 },
          content: { type: 'string', minLength: 10 },
        },
      },
      UpdatePostRequest: {
        type: 'object',
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 255 },
          content: { type: 'string', minLength: 10 },
        },
      },
      // ─── Comment ───────────────────────────────────
      CommentResponse: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          post_id: { type: 'string', format: 'uuid' },
          content: { type: 'string' },
          author_id: { type: 'string', format: 'uuid' },
          created_at: { type: 'string', format: 'date-time' },
          author: { $ref: '#/components/schemas/UserResponse' },
        },
      },
      CreateCommentRequest: {
        type: 'object',
        required: ['post_id', 'content'],
        properties: {
          post_id: { type: 'string', format: 'uuid' },
          content: { type: 'string', minLength: 1 },
        },
      },
      UpdateCommentRequest: {
        type: 'object',
        required: ['content'],
        properties: {
          content: { type: 'string', minLength: 1 },
        },
      },
      // ─── Common ────────────────────────────────────
      PaginatedResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          message: { type: 'string' },
          data: { type: 'array', items: {} },
          pagination: {
            type: 'object',
            properties: {
              page: { type: 'integer' },
              limit: { type: 'integer' },
              total: { type: 'integer' },
              totalPages: { type: 'integer' },
            },
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          error: { type: 'object' },
        },
      },
    },
  },
};

const options = {
  swaggerDefinition,
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
