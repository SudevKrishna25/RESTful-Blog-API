/**
 * JWT Authentication Middleware
 * Verifies the JWT token from the Authorization header.
 */

const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');

/**
 * Middleware: Requires a valid JWT token.
 * Attaches decoded user payload to req.user.
 */
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw AppError.unauthorized('Access denied. No token provided.');
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw AppError.unauthorized('Access denied. Malformed token.');
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = decoded; // { id, email, role }
    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }
    if (error.name === 'JsonWebTokenError') {
      return next(AppError.unauthorized('Invalid token.'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(AppError.unauthorized('Token has expired.'));
    }
    return next(AppError.unauthorized('Authentication failed.'));
  }
};

/**
 * Middleware: Optionally attaches user if token present, but doesn't require it.
 * Useful for endpoints that behave differently for authenticated users.
 */
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      if (token) {
        const decoded = jwt.verify(token, env.JWT_SECRET);
        req.user = decoded;
      }
    }
  } catch {
    // Ignore token errors for optional auth
  }
  next();
};

module.exports = { authenticate, optionalAuth };
