
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const name = localStorage.getItem('name');
    return token ? { token, role, name } : null;
  });
  const [loading, setLoading] = useState(true);

  // Validate token on app startup
  useEffect(() => {
    const validateToken = () => {
      const token = localStorage.getItem('token');
      const role = localStorage.getItem('role');
      const name = localStorage.getItem('name');
      
      if (token && role && name) {
        // Simple validation - check if token exists and has reasonable format
        if (token.length > 10) {
          setUser({ token, role, name });
        } else {
          console.log('Invalid token format, clearing auth state');
          localStorage.clear();
          setUser(null);
        }
      }
      setLoading(false);
    };
    
    // Small delay to ensure localStorage is ready
    const timer = setTimeout(validateToken, 100);
    return () => clearTimeout(timer);
  }, []);

  // Login with Gmail (email) + password.
  // Backend auto-detects whether the user is a DRIVER or OFFICER based on email.
  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    localStorage.setItem('name', data.name);
    setUser({ token: data.token, role: data.role, name: data.name });
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
