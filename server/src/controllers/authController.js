const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { generateToken, setAuthCookie, clearAuthCookie } = require('../utils/tokenUtils');

/**
 * Returns only safe public user fields so passwords or internal metadata are never exposed.
 */
const formatUserResponse = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

/**
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
  });

  const token = generateToken(user._id);
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: {
      user: formatUserResponse(user),
    },
  });
});

/**
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  // Explicitly select password because the User schema hides it by default
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = generateToken(user._id);
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: {
      user: formatUserResponse(user),
    },
  });
});

/**
 * @route   POST /api/auth/logout
 * @access  Public (safe to call even if session already expired)
 */
const logoutUser = (req, res) => {
  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    message: 'Logout successful.',
  });
};

/**
 * @route   GET /api/auth/me
 * @access  Private
 */
const getCurrentUser = (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: formatUserResponse(req.user),
    },
  });
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
};
