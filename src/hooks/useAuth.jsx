import React, { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, signup as apiSignup, apiFetch } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [currentUser, setCurrentUser] = useState(() => {
    const userId = localStorage.getItem('user_id');
    const username = localStorage.getItem('username');
    const profile_picture_url = localStorage.getItem('profile_picture_url');
    if (userId && username) {
      return { id: userId, username, profile_picture_url: profile_picture_url || null };
    }
    return null;
  });
  const [loading, setLoading] = useState(false);

  // Sync state with custom auth event triggered by 401s in api client
  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setCurrentUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user_id');
      localStorage.removeItem('username');
      localStorage.removeItem('profile_picture_url');
    };

    window.addEventListener('auth-unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth-unauthorized', handleUnauthorized);
    };
  }, []);

  // Auto-fetch profile picture if missing but token exists
  useEffect(() => {
    if (!token || !currentUser || currentUser.profile_picture_url) return;
    let active = true;
    async function fetchPfp() {
      try {
        const data = await apiFetch(`/users/${currentUser.id}/profile`);
        if (active && data && data.profile_picture_url) {
          setCurrentUser(prev => prev ? { ...prev, profile_picture_url: data.profile_picture_url } : null);
          localStorage.setItem('profile_picture_url', data.profile_picture_url);
        }
      } catch (err) {
        console.error("Failed to load user profile picture:", err);
      }
    }
    fetchPfp();
    return () => {
      active = false;
    };
  }, [token, currentUser?.id]);

  const updateCurrentUser = (fields) => {
    setCurrentUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...fields };
      if ('profile_picture_url' in fields) {
        if (fields.profile_picture_url) {
          localStorage.setItem('profile_picture_url', fields.profile_picture_url);
        } else {
          localStorage.removeItem('profile_picture_url');
        }
      }
      if (fields.username) {
        localStorage.setItem('username', fields.username);
      }
      return updated;
    });
  };

  const login = async (usernameOrEmail, password) => {
    setLoading(true);
    try {
      const data = await apiLogin(usernameOrEmail, password);
      const { access_token, user_id, profile_picture_url } = data;
      
      // Determine what to store as username
      let resolvedUsername = usernameOrEmail;
      if (usernameOrEmail.includes('@')) {
        resolvedUsername = usernameOrEmail.split('@')[0];
      }

      localStorage.setItem('token', access_token);
      localStorage.setItem('user_id', String(user_id));
      localStorage.setItem('username', resolvedUsername);
      if (profile_picture_url) {
        localStorage.setItem('profile_picture_url', profile_picture_url);
      } else {
        localStorage.removeItem('profile_picture_url');
      }
      localStorage.removeItem('anon_actions_count');

      setToken(access_token);
      setCurrentUser({
        id: String(user_id),
        username: resolvedUsername,
        profile_picture_url: profile_picture_url || null
      });
      return data;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (username, email, password) => {
    setLoading(true);
    try {
      const data = await apiSignup(username, email, password);
      const { access_token, user_id, profile_picture_url } = data;

      localStorage.setItem('token', access_token);
      localStorage.setItem('user_id', String(user_id));
      localStorage.setItem('username', username);
      if (profile_picture_url) {
        localStorage.setItem('profile_picture_url', profile_picture_url);
      } else {
        localStorage.removeItem('profile_picture_url');
      }
      localStorage.removeItem('anon_actions_count');

      setToken(access_token);
      setCurrentUser({
        id: String(user_id),
        username,
        profile_picture_url: profile_picture_url || null
      });
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('username');
    localStorage.removeItem('profile_picture_url');
    setToken(null);
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        currentUser,
        loading,
        login,
        signup,
        logout,
        updateCurrentUser,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
