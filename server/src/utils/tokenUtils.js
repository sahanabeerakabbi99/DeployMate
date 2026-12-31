const jwt = require('jsonwebtoken');
const ApiError = require('./ApiError');

const DEFAULT_EXPIRES_IN = '7d';
const DEFAULT_COOKIE_NAME = 'deploymate_token';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const getCookieName = () => process.env.COOKIE_NAME || DEFAULT_COOKIE_NAME;

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || !secret.trim()) {
    throw new ApiError(500, 'JWT_SECRET is not configured on the server.');
  }
  return secret;
};

const getJwtExpiresIn = () => process.env.JWT_EXPIRES_IN || DEFAULT_EXPIRES_IN;

/**
 * Converts simple JWT duration strings like "7d", "24h", "30m", or "60s" to milliseconds
 * so the cookie expiration stays aligned with the token expiration.
 */
const parseDurationToMs = (duration) => {
  const match = String(duration).trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    return SEVEN_DAYS_MS;
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
};

const getCookieOptions = () => ({
  httpOnly: true, // Prevents client-side JavaScript from reading the token (XSS protection)
  secure: process.env.NODE_ENV === 'production', // Send only over HTTPS in production
  sameSite: 'lax', // Mitigates CSRF while keeping standard navigation working
  path: '/',
});

/**
 * Signs a JWT containing the authenticated user's ID in the `sub` claim.
 */
const generateToken = (userId) =>
  jwt.sign({ sub: userId.toString() }, getJwtSecret(), {
    expiresIn: getJwtExpiresIn(),
  });

const verifyToken = (token) => jwt.verify(token, getJwtSecret());

const setAuthCookie = (res, token) => {
  res.cookie(getCookieName(), token, {
    ...getCookieOptions(),
    maxAge: parseDurationToMs(getJwtExpiresIn()),
  });
};

const clearAuthCookie = (res) => {
  res.clearCookie(getCookieName(), getCookieOptions());
};

module.exports = {
  getCookieName,
  generateToken,
  verifyToken,
  setAuthCookie,
  clearAuthCookie,
};
