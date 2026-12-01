import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAndFetchProfile = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const res = await API.get('/auth/profile');
          if (res.data?.user) {
            setUser(res.data.user);
            localStorage.setItem('user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.warn("Could not fetch remote profile, using cached user:", err.message);
        }
      }
      setLoading(false);
    };

    verifyAndFetchProfile();
  }, []);

  const loginUser = (data) => {
    // data = { token, user }
    if (data.token) {
      localStorage.setItem('token', data.token);
      setToken(data.token);
    }
    if (data.user) {
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
    }
  };

  const logoutUser = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedUserData) => {
    const updated = { ...user, ...updatedUserData };
    localStorage.setItem('user', JSON.stringify(updated));
    setUser(updated);
  };

  const refreshProfile = async () => {
    try {
      const res = await API.get('/auth/profile');
      if (res.data?.user) {
        setUser(res.data.user);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        return res.data.user;
      }
    } catch (err) {
      console.error("Refresh profile error:", err);
    }
    return user;
  };

  const isAdmin = user?.role === 'SUPER_ADMIN';
  const isOwner = user?.role === 'RESTAURANT_OWNER';
  const isCustomer = user?.role === 'CUSTOMER' || (!isAdmin && !isOwner);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        loginUser,
        logoutUser,
        updateUser,
        refreshProfile,
        isAuthenticated: !!token && !!user,
        isAdmin,
        isOwner,
        isCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
