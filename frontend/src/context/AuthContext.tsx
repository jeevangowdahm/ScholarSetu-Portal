import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, StudentProfile } from '../types';
import api from '../services/api';

interface AuthContextType {
  user: User | null;
  profile: StudentProfile | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<any>;
  verifyMFA: (tempToken: string, code: string) => Promise<any>;
  loginWithGoogle: (credentialOrPayload: string | { credential?: string; code?: string; redirect_uri?: string; state?: string }) => Promise<any>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('scholarsetu_token') || localStorage.getItem('access_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    const currentToken = localStorage.getItem('scholarsetu_token') || localStorage.getItem('access_token');
    if (!currentToken) {
      setUser(null);
      setProfile(null);
      setIsLoading(false);
      return;
    }

    try {
      const response = await api.get<{ success: boolean; user: User; profile: StudentProfile }>('/api/v1/auth/me');
      if (response && response.user) {
        setUser(response.user);
        setProfile(response.profile || null);
      }
    } catch {
      // If token expired or invalid, clear it
      localStorage.removeItem('scholarsetu_token');
      setToken(null);
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const data = await api.post<{
        success: boolean;
        access_token?: string;
        user?: User;
        profile?: StudentProfile;
        mfa_required?: boolean;
        mfa_token?: string;
      }>('/api/v1/auth/login', { email, password });

      if (data.mfa_required) {
        return data;
      }

      if (data.access_token) {
        localStorage.setItem('scholarsetu_token', data.access_token);
        setToken(data.access_token);
        if (data.user) setUser(data.user);
        setProfile(data.profile || null);
      }
      return data;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyMFA = async (tempToken: string, code: string) => {
    setIsLoading(true);
    try {
      const data = await api.post<{
        success: boolean;
        access_token: string;
        user: User;
        profile: StudentProfile;
      }>('/api/v1/auth/mfa/challenge', { temp_token: tempToken, code });

      if (data.access_token) {
        localStorage.setItem('scholarsetu_token', data.access_token);
        setToken(data.access_token);
        setUser(data.user);
        setProfile(data.profile || null);
      }
      return data;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (credentialOrPayload: string | { credential?: string; code?: string; redirect_uri?: string; state?: string }) => {
    setIsLoading(true);
    try {
      const payload = typeof credentialOrPayload === 'string'
        ? { credential: credentialOrPayload }
        : credentialOrPayload;
      const data = await api.post<{ success: boolean; access_token: string; user: User; profile: StudentProfile }>(
        '/api/v1/auth/google',
        payload
      );
      if (data && data.access_token) {
        localStorage.setItem('scholarsetu_token', data.access_token);
        setToken(data.access_token);
        if (data.user) setUser(data.user);
        setProfile(data.profile || null);
      }
      return data;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (fullName: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const data = await api.post<{ success: boolean; access_token: string; user: User; profile: StudentProfile }>(
        '/api/v1/auth/register',
        { full_name: fullName, email, password }
      );
      localStorage.setItem('scholarsetu_token', data.access_token);
      setToken(data.access_token);
      setUser(data.user);
      setProfile(data.profile || null);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('scholarsetu_token');
    setToken(null);
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        isLoading,
        login,
        verifyMFA,
        loginWithGoogle,
        register,
        logout,
        refreshUser,
      }}
    >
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
