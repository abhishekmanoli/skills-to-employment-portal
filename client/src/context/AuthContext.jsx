import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
const AuthContext = createContext(undefined);
export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(() => authService.getCurrentUser());
    useEffect(() => {
        const user = authService.getCurrentUser();
        if (user) {
            setCurrentUser(user);
        }
    }, []);
    const login = async (credentials) => {
        const user = await authService.login(credentials);
        setCurrentUser(user);
        return user;
    };
    const register = async (data) => {
        const user = await authService.register(data);
        setCurrentUser(user);
        return user;
    };
    const logout = async () => {
        await authService.logout();
        setCurrentUser(null);
    };
    const switchPersona = (newRole) => {
        const user = authService.switchDemoRole(newRole);
        setCurrentUser(user);
        return user;
    };
    const role = currentUser?.role || 'student';
    const isAuthenticated = !!currentUser;
    const isStudent = role === 'student';
    const isEmployer = role === 'employer';
    const isAdmin = role === 'admin';
    return (<AuthContext.Provider value={{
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
        }}>
      {children}
    </AuthContext.Provider>);
};
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
