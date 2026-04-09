/**
 * Role-Based Authorization Middleware
 * Restricts access based on user roles.
 */

const AppError = require('../utils/AppError');

/**
 * Creates a middleware that allows only specified roles.
 * @param  {...string} roles - Allowed roles (e.g., 'ADMIN', 'USER')
 * @returns {Function} Express middleware
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(AppError.unauthorized('Authentication required.'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        AppError.forbidden(
          `Access denied. Required role(s): ${roles.join(', ')}. Your role: ${req.user.role}`
        )
      );
    }

    next();
  };
};

module.exports = authorize;
