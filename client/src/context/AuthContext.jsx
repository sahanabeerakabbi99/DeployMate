import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { setUnauthorizedHandler } from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionMessage, setSessionMessage] = useState('');

  // Verify whether a valid HttpOnly JWT cookie already exists on initial load
  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      try {
        const response = await authService.getCurrentUser();
        if (isMounted) {
          setUser(response.data.user);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    checkSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Automatically clear auth state if a protected API returns 401 mid-session
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setSessionMessage('Your session expired. Please sign in again.');
    });

    return () => setUnauthorizedHandler(null);
  }, []);

  const register = useCallback(async (payload) => {
    const response = await authService.register(payload);
    setSessionMessage('');
    setUser(response.data.user);
    return response;
  }, []);

  const login = useCallback(async (payload) => {
    const response = await authService.login(payload);
    setSessionMessage('');
    setUser(response.data.user);
    return response;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setSessionMessage('');
    }
  }, []);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage('');
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    sessionMessage,
    clearSessionMessage,
    register,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
