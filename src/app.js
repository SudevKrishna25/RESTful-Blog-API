/**
 * Express Application Setup
 * Configures middleware, routes, and error handling.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');

const env = require('./config/env');
const swaggerSpec = require('./config/swagger');
const routes = require('./routes');
const { morganMiddleware } = require('./middleware/logger');
const requestIdMiddleware = require('./middleware/requestId');
const { rateLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const AppError = require('./utils/AppError');

const app = express();

// ─── Security Middleware ───────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN }));

// ─── Request Parsing ───────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Request ID Tracking ──────────────────────────────────────
app.use(requestIdMiddleware);

// ─── HTTP Logging ──────────────────────────────────────────────
app.use(morganMiddleware);

// ─── Rate Limiting ─────────────────────────────────────────────
app.use(rateLimiter);

// ─── API Documentation ────────────────────────────────────────
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'InnoBYTES Blog API Documentation',
  })
);

// Serve raw OpenAPI spec
app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

// ─── Health Check ──────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'InnoBYTES Blog API is running.',
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ────────────────────────────────────────────────
// Versioned routes
app.use('/api/v1', routes);

// Non-versioned aliases (for strict compliance with requirements)
app.use('/', routes);

// ─── 404 Handler ───────────────────────────────────────────────
app.all('*', (req, res, next) => {
  next(AppError.notFound(`Route ${req.method} ${req.originalUrl} not found.`));
});

// ─── Global Error Handler ──────────────────────────────────────
app.use(errorHandler);

module.exports = app;
