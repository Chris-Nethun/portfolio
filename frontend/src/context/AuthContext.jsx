import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('adminToken'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyToken = async () => {
      const storedToken = localStorage.getItem('adminToken');
      if (!storedToken) {
        setToken(null);
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const response = await API.get('/auth/verify');
        if (response.data && (response.data.success || response.data.user || response.data.admin || response.data.valid)) {
          setUser(response.data.admin || response.data.user || { email: response.data.email || 'Admin' });
          setToken(storedToken);
        } else {
          // If verify explicitly failed
          localStorage.removeItem('adminToken');
          setToken(null);
          setUser(null);
        }
      } catch (error) {
        console.error('Token verification failed:', error);
        localStorage.removeItem('adminToken');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await API.post('/auth/login', { email, password });
      const data = response.data;
      const receivedToken = data.token || (data.data && data.data.token);
      const userData = data.admin || data.user || (data.data && (data.data.admin || data.data.user)) || { email };

      if (receivedToken) {
        localStorage.setItem('adminToken', receivedToken);
        setToken(receivedToken);
        setUser(userData);
        return { success: true, user: userData };
      } else {
        return { success: false, message: data.message || 'Login failed. No token received.' };
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Login failed. Please check your credentials.';
      return { success: false, message: errorMsg };
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    setToken(null);
    setUser(null);
  };

  const updateSession = (newToken, newUser) => {
    if (newToken) {
      localStorage.setItem('adminToken', newToken);
      setToken(newToken);
    }
    if (newUser) {
      setUser(newUser);
    }
  };

  const value = {
    token,
    user,
    isAuthenticated: !!token,
    loading,
    login,
    logout,
    updateSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
