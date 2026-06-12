import React, { createContext, useState, useEffect, useContext } from 'react';
import axiosInstance from '../utils/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUserLoggedIn = async () => {
      const token = localStorage.getItem('leadflow_token');
      if (token) {
        try {
          const { data } = await axiosInstance.get('/auth/me');
          if (data.success) {
            setUser(data.data);
          } else {
            localStorage.removeItem('leadflow_token');
          }
        } catch (error) {
          console.error('Session recovery failed:', error);
          localStorage.removeItem('leadflow_token');
        }
      }
      setLoading(false);
    };

    checkUserLoggedIn();
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await axiosInstance.post('/auth/login', { email, password });
      if (data.success && data.data.token) {
        localStorage.setItem('leadflow_token', data.data.token);
        setUser({
          _id: data.data._id,
          name: data.data.name,
          email: data.data.email,
          role: data.data.role,
        });
        return { success: true };
      }
      return { success: false, message: 'Invalid credentials' };
    } catch (error) {
      console.error('Login error:', error);
      const message = error.response?.data?.message || 'Server error, please try again later';
      return { success: false, message };
    }
  };

  const logout = () => {
    localStorage.removeItem('leadflow_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
