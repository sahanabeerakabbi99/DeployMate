const ApiError = require('../utils/ApiError');

/**
 * Handles requests that do not match any registered Express route.
 */
const notFoundMiddleware = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

module.exports = notFoundMiddleware;
