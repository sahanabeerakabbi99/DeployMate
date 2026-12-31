import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

let unauthorizedHandler = null;

/**
 * Registers a callback invoked whenever a protected API request returns 401
 * so AuthContext can clear stale session state cleanly.
 */
export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

const api = axios.create({
  baseURL,
  withCredentials: true, // Send and receive HttpOnly JWT cookies across requests
  headers: {
    'Content-Type': 'application/json',
  },
});

const AUTH_EXEMPT_PATHS = ['/auth/login', '/auth/register', '/auth/logout', '/auth/me'];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthExempt = AUTH_EXEMPT_PATHS.some((path) => requestUrl.includes(path));

    if (status === 401 && !isAuthExempt && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler();
    }

    return Promise.reject(error);
  }
);

/**
 * Extracts a readable error message from an Axios error response.
 */
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.request && !error.response) {
    return 'Unable to reach the server. Please verify the backend API is running.';
  }
  return error.message || fallback;
};

/**
 * Converts backend express-validator errors into a `{ fieldName: message }` lookup object.
 */
export const getFieldErrors = (error) => {
  const errors = error.response?.data?.errors;
  if (!Array.isArray(errors)) {
    return {};
  }

  return errors.reduce((acc, item) => {
    if (item.field && !acc[item.field]) {
      acc[item.field] = item.message;
    }
    return acc;
  }, {});
};

export default api;
