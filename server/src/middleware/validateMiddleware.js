const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Checks express-validator results and forwards a structured 400 error if invalid.
 */
const validateRequest = (req, res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const formattedErrors = result.array().map((error) => ({
      field: error.path,
      message: error.msg,
    }));

    return next(new ApiError(400, 'Validation failed.', formattedErrors));
  }

  return next();
};

module.exports = validateRequest;
