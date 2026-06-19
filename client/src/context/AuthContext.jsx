import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('stylegen_token');
      const savedUser = localStorage.getItem('stylegen_user');

      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          setIsAuthenticated(true);
          
          // Verify token against server on load
          const res = await API.get('/auth/profile');
          if (res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('stylegen_user', JSON.stringify(res.data.user));
          }
        } catch (error) {
          console.error('Session validation failed:', error);
          // Token expired or invalid
          localStorage.removeItem('stylegen_token');
          localStorage.removeItem('stylegen_user');
          setUser(null);
          setIsAuthenticated(false);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Login handler
  const login = async (email, password) => {
    try {
      setLoading(true);
      const res = await API.post('/auth/login', { email, password });
      
      if (res.data.success) {
        const { token, user: userData } = res.data;
        localStorage.setItem('stylegen_token', token);
        localStorage.setItem('stylegen_user', JSON.stringify(userData));
        setUser(userData);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, message: 'Login failed' };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Invalid email or password',
      };
    } finally {
      setLoading(false);
    }
  };

  // Register handler
  const register = async (name, email, password) => {
    try {
      setLoading(true);
      const res = await API.post('/auth/register', { name, email, password });
      
      if (res.data.success) {
        const { token, user: userData } = res.data;
        localStorage.setItem('stylegen_token', token);
        localStorage.setItem('stylegen_user', JSON.stringify(userData));
        setUser(userData);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, message: 'Registration failed' };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Error occurred during registration',
      };
    } finally {
      setLoading(false);
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('stylegen_token');
    localStorage.removeItem('stylegen_user');
    setUser(null);
    setIsAuthenticated(false);
  };

  // Update profile handler
  const updateProfile = async (profileData) => {
    try {
      const res = await API.put('/auth/profile', profileData);
      
      if (res.data.success) {
        const { token, user: userData } = res.data;
        localStorage.setItem('stylegen_token', token);
        localStorage.setItem('stylegen_user', JSON.stringify(userData));
        setUser(userData);
        return { success: true };
      }
      return { success: false, message: 'Update failed' };
    } catch (error) {
      console.error('Update profile error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Error updating profile info',
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
