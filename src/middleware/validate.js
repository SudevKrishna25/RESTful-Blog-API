/**
 * Zod Validation Middleware
 * Validates request body, query, or params against a Zod schema.
 */

const AppError = require('../utils/AppError');

/**
 * Creates a validation middleware for the given Zod schema.
 * @param {import('zod').ZodSchema} schema - Zod schema to validate against
 * @param {'body' | 'query' | 'params'} source - Request property to validate
 * @returns {Function} Express middleware
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));

      const error = AppError.badRequest('Validation failed');
      error.validationErrors = errors;
      return next(error);
    }

    // Replace with parsed/coerced data
    req[source] = result.data;
    next();
  };
};

module.exports = validate;
