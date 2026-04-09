/**
 * Standardized API Response Formatter
 * Provides consistent JSON response structure across all endpoints.
 */

class ApiResponse {
  /**
   * Success response
   * @param {object} res - Express response object
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Success message
   * @param {*} data - Response payload
   * @param {object} [meta] - Additional metadata (pagination, etc.)
   */
  static success(res, statusCode, message, data = null, meta = null) {
    const response = {
      success: true,
      message,
    };

    if (data !== null) {
      response.data = data;
    }

    if (meta !== null) {
      response.pagination = meta;
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Error response
   * @param {object} res - Express response object
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Error message
   * @param {*} [errors] - Detailed errors (validation, etc.)
   */
  static error(res, statusCode, message, errors = null) {
    const response = {
      success: false,
      message,
    };

    if (errors !== null) {
      response.errors = errors;
    }

    return res.status(statusCode).json(response);
  }

  // Convenience methods
  static ok(res, message, data, meta) {
    return ApiResponse.success(res, 200, message, data, meta);
  }

  static created(res, message, data) {
    return ApiResponse.success(res, 201, message, data);
  }

  static noContent(res) {
    return res.status(204).send();
  }
}

module.exports = ApiResponse;
