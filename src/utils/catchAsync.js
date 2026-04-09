/**
 * Async Error Wrapper
 * Wraps async route handlers to catch rejected promises
 * and forward them to the global error handler.
 */

const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = catchAsync;
