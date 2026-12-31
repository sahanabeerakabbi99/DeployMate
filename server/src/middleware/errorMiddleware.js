/**
 * Centralized Express error-handling middleware.
 * Translates common Mongoose, JWT, and JSON parsing errors into clean,
 * consistent JSON responses without leaking sensitive internals.
 */
const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = Array.isArray(err.errors) ? err.errors : [];

  // Invalid MongoDB ObjectId format (e.g. /api/deployments/not-an-id)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // MongoDB duplicate unique key error (e.g. duplicate email on registration)
  if (err.code === 11000) {
    const duplicateFields = Object.keys(err.keyValue || {});
    const fieldLabel = duplicateFields.length ? duplicateFields.join(', ') : 'field';
    statusCode = 409;
    message = `An account or record with that ${fieldLabel} already exists.`;
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError' && err.errors && !Array.isArray(err.errors)) {
    statusCode = 400;
    message = 'Validation failed.';
    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload.';
  }

  // JWT verification failures
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token. Please log in again.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please log in again.';
  }

  // Do not expose raw internal error details for unexpected 500 errors
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'An unexpected error occurred on the server.';
  }

  const responseBody = {
    success: false,
    message,
  };

  if (errors.length > 0) {
    responseBody.errors = errors;
  }

  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    responseBody.stack = err.stack;
  }

  res.status(statusCode).json(responseBody);
};

module.exports = errorMiddleware;
