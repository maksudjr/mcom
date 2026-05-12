import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthState } from '../types';

interface AuthContextType {
  auth: AuthState;
  login: (username: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<AuthState>(() => {
    const saved = localStorage.getItem('maksud_computers_auth');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return { isAuthenticated: false, username: '' };
      }
    }
    return { isAuthenticated: false, username: '' };
  });

  const login = (username: string) => {
    const newState = { isAuthenticated: true, username };
    setAuth(newState);
    localStorage.setItem('maksud_computers_auth', JSON.stringify(newState));
  };

  const logout = () => {
    const newState = { isAuthenticated: false, username: '' };
    setAuth(newState);
    localStorage.removeItem('maksud_computers_auth');
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
