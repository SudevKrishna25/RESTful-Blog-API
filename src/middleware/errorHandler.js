/**
 * Global Error Handler Middleware
 * Catches all errors and returns standardized error responses.
 */

const env = require('../config/env');
const { logger } = require('./logger');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  const isOperational = err.isOperational || false;

  // Log the error
  if (statusCode >= 500) {
    logger.error(`[${req.requestId || 'N/A'}] ${err.stack || err.message}`);
  } else {
    logger.warn(`[${req.requestId || 'N/A'}] ${statusCode} - ${message}`);
  }

  // Prisma-specific errors
  if (err.code === 'P2002') {
    statusCode = 409;
    const field = err.meta?.target?.join(', ') || 'field';
    message = `A record with this ${field} already exists.`;
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record not found.';
  } else if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Invalid reference. Related record not found.';
  }

  // Build response
  const response = {
    success: false,
    message,
  };

  // Include validation errors if present
  if (err.validationErrors) {
    response.errors = err.validationErrors;
  }

  // Include stack trace in development
  if (env.isDevelopment() && !isOperational) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
