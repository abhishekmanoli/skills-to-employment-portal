import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { authService, LoginCredentials, RegisterData } from '../services/authService';

interface AuthContextType {
  currentUser: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<User>;
  register: (data: RegisterData) => Promise<User>;
  logout: () => Promise<void>;
  switchPersona: (role: UserRole) => User;
  isStudent: boolean;
  isEmployer: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => authService.getCurrentUser());

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  const login = async (credentials: LoginCredentials): Promise<User> => {
    const user = await authService.login(credentials);
    setCurrentUser(user);
    return user;
  };

  const register = async (data: RegisterData): Promise<User> => {
    const user = await authService.register(data);
    setCurrentUser(user);
    return user;
  };

  const logout = async (): Promise<void> => {
    await authService.logout();
    setCurrentUser(null);
  };

  const switchPersona = (newRole: UserRole): User => {
    const user = authService.switchDemoRole(newRole);
    setCurrentUser(user);
    return user;
  };

  const role = currentUser?.role || 'student';
  const isAuthenticated = !!currentUser;
  const isStudent = role === 'student';
  const isEmployer = role === 'employer';
  const isAdmin = role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        isAuthenticated,
        login,
        register,
        logout,
        switchPersona,
        isStudent,
        isEmployer,
        isAdmin,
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

