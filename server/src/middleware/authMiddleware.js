const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getCookieName, verifyToken } = require('../utils/tokenUtils');

/**
 * Protects private routes by verifying the JWT stored in the HttpOnly cookie
 * and attaching the authenticated user document to req.user.
 */
const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies ? req.cookies[getCookieName()] : undefined;

  if (!token) {
    throw new ApiError(401, 'Authentication required. Please log in.');
  }

  const decoded = verifyToken(token);
  const user = await User.findById(decoded.sub);

  if (!user) {
    throw new ApiError(401, 'User account no longer exists. Please log in again.');
  }

  req.user = user;
  next();
});

module.exports = { protect };
