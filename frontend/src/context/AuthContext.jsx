import React, { createContext, useState, useEffect, useRef } from 'react';
import axios from 'axios';

const AuthContext = createContext();

axios.defaults.baseURL = 'http://localhost:5000';
axios.defaults.withCredentials = true;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const timeoutRef = useRef(null);

  // Set up axios interceptor to handle auto-logout on 401
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        // Only trigger logout on 401 if we're not already on the login page
        // and avoid looping if the logout request itself fails (though we made it public now)
        const isAuthRequest = error.config?.url === '/login' || error.config?.url === '/register' || error.config?.url === '/me';
        
        if (error.response?.status === 401 && !isAuthRequest) {
          console.warn('Unauthorized request detected, logging out...', error.config?.url);
          logout();
        }
        return Promise.reject(error);
      }
    );
    return () => axios.interceptors.response.eject(interceptor);
  }, []); // logout is stable enough as a reference here, but we'll use a ref-like approach or just rely on it

  const logout = React.useCallback(async () => {
    try {
      console.log('Logging out user...');
      await axios.post('/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    }
  }, []);

  // Idle Timer Logic (15 Minutes)
  const resetTimer = React.useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (user) {
      timeoutRef.current = setTimeout(() => {
        console.log('User idle for 15 minutes, logging out...');
        logout();
        alert('You have been logged out due to 15 minutes of inactivity.');
      }, 15 * 60 * 1000); // 15 Minutes
    }
  }, [user, logout]);

  useEffect(() => {
    const events = ['mousemove', 'mousedown', 'click', 'scroll', 'keypress'];
    const handler = () => resetTimer();

    if (user) {
      events.forEach(event => window.addEventListener(event, handler));
      resetTimer();
    }

    return () => {
      events.forEach(event => window.removeEventListener(event, handler));
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [user, resetTimer]);

  useEffect(() => {
    // Check if user is authenticated (using cookie) on initial load
    setLoading(true);
    axios.get('/me')
      .then(res => {
        console.log('User session verified:', res.data.email);
        const u = res.data;
        if (u && u._id && !u.id) {
          u.id = u._id;
        }
        setUser(u);
      })
      .catch((err) => {
        console.log('No active session found.');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    try {
      const res = await axios.post('/login', { email, password });
      const { user } = res.data;
      console.log('Login success:', user.email);
      setUser(user);
      return user;
    } catch (error) {
      console.error('Login error:', error.response?.data?.message || error.message);
      throw error;
    }
  };

  const register = async (name, email, password, role, country) => {
    try {
      const res = await axios.post('/register', { name, email, password, role, country });
      return res.data;
    } catch (error) {
      throw error;
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// custom hook for consuming AuthContext
export const useAuth = () => React.useContext(AuthContext);

export default AuthContext;
