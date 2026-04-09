/**
 * Request ID Middleware
 * Assigns a unique UUID to each incoming request for traceability.
 */

const { v4: uuidv4 } = require('uuid');

const requestIdMiddleware = (req, res, next) => {
  // Use existing header or generate new
  const requestId = req.headers['x-request-id'] || uuidv4();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  next();
};

module.exports = requestIdMiddleware;
