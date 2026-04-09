/**
 * Rate Limiting Middleware
 * Prevents abuse by limiting the number of requests per IP.
 */

const rateLimit = require('express-rate-limit');
const env = require('../config/env');

const rateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS, // 15 minutes
  max: env.RATE_LIMIT_MAX_REQUESTS,   // 100 requests per window
  standardHeaders: true,               // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false,                // Disable `X-RateLimit-*` headers
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
  skip: () => env.isTest(), // Skip rate limiting in test environment
});

// Stricter limiter for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,                   // 20 attempts per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
  skip: () => env.isTest(),
});

module.exports = { rateLimiter, authLimiter };
