/**
 * Escapes special regular-expression characters in user search input
 * so MongoDB $regex queries match literal text safely.
 */
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { escapeRegex };
