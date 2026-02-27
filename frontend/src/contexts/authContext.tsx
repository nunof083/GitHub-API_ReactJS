import React, { createContext, useState, ReactNode } from 'react';
import { User } from '../models/user';

export interface AuthContextType {
  // État utilisateur
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;

  // État du formulaire de login
  loginForm: {
    userName: string;
    password: string;
  };
  
  // États de chargement et erreur
  loading: boolean;
  error: string;
  
  // Actions
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (user: User, token: string) => void;
  updateLoginForm: (field: 'userName' | 'password', value: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string) => void;
  clearError: () => void;
  logout: () => void;
  resetLoginForm: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    // Initialiser depuis localStorage si disponible
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    // Initialiser le token depuis localStorage si disponible
    return localStorage.getItem('token');
  });

  const [loginForm, setLoginForm] = useState({
    userName: '',
    password: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isAuthenticated = user !== null && token !== null;

  // Fonction pour gérer la connexion avec token
  const login = (user: User, token: string) => {
    setUser(user);
    setToken(token);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
  };

  const updateLoginForm = (field: 'userName' | 'password', value: string) => {
    setLoginForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const clearError = () => setError('');

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    resetLoginForm();
  };

  const resetLoginForm = () => {
    setLoginForm({
      userName: '',
      password: ''
    });
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      token,
      loginForm,
      loading,
      error,
      setUser,
      setToken,
      login,
      updateLoginForm,
      setLoading,
      setError,
      clearError,
      logout,
      resetLoginForm
    }}>
      {children}
    </AuthContext.Provider>
  );
};