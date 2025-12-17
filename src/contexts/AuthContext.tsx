import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  sessionToken: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Dummy users for demo
const DEMO_USERS: Record<string, { password: string; user: User }> = {
  'demo@erecharge.com': {
    password: 'demo123',
    user: { id: 'user_001', email: 'demo@erecharge.com', name: 'Demo User' },
  },
  'admin@erecharge.com': {
    password: 'admin123',
    user: { id: 'user_002', email: 'admin@erecharge.com', name: 'Admin User' },
  },
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('erecharge_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [sessionToken, setSessionToken] = useState<string | null>(() => {
    return localStorage.getItem('erecharge_session');
  });
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const normalizedEmail = email.toLowerCase();
    const demoUser = DEMO_USERS[normalizedEmail];
    
    if (demoUser && demoUser.password === password) {
      const token = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      setUser(demoUser.user);
      setSessionToken(token);
      localStorage.setItem('erecharge_user', JSON.stringify(demoUser.user));
      localStorage.setItem('erecharge_session', token);
      setIsLoading(false);
      return true;
    }
    
    setIsLoading(false);
    return false;
  }, []);

  const signup = useCallback(async (email: string, password: string, name: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const normalizedEmail = email.toLowerCase();
    
    // Check if user exists
    if (DEMO_USERS[normalizedEmail]) {
      setIsLoading(false);
      return false;
    }
    
    // Create new user (in demo, just log them in)
    const newUser: User = {
      id: `user_${Date.now()}`,
      email: normalizedEmail,
      name,
    };
    
    const token = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setUser(newUser);
    setSessionToken(token);
    localStorage.setItem('erecharge_user', JSON.stringify(newUser));
    localStorage.setItem('erecharge_session', token);
    setIsLoading(false);
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setSessionToken(null);
    localStorage.removeItem('erecharge_user');
    localStorage.removeItem('erecharge_session');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user && !!sessionToken,
        isLoading,
        login,
        signup,
        logout,
        sessionToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
