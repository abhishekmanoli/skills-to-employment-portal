import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { hydrate } from '../services/dataStore';
const AuthContext = createContext(undefined);
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const [dataVersion, setDataVersion] = useState(0);
  // Restore the session (JWT in localStorage) and load fresh data from MongoDB.
  useEffect(() => {
    authService
      .restoreSession()
      .then((u) => setCurrentUser(u))
      .catch(() => {
        authService.logout();
        setCurrentUser(null);
      })
      .finally(() => setIsReady(true));
  }, []);
  const refreshData = useCallback(async () => {
    if (!authService.hasSession()) return;
    const data = await hydrate();
    setCurrentUser(data.user);
    setDataVersion((v) => v + 1);
  }, []);
  // A failed background write → reload server truth. Expired token → sign out.
  useEffect(() => {
    const onResync = () => refreshData().catch(() => {});
    const onUnauthorized = () => {
      authService.logout();
      setCurrentUser(null);
    };
    window.addEventListener('skillbridge:resync', onResync);
    window.addEventListener('skillbridge:unauthorized', onUnauthorized);
    return () => {
      window.removeEventListener('skillbridge:resync', onResync);
      window.removeEventListener('skillbridge:unauthorized', onUnauthorized);
    };
  }, [refreshData]);
  const login = async (credentials) => {
    const user = await authService.login(credentials);
    setCurrentUser(user);
    setDataVersion((v) => v + 1);
    return user;
  };
  const register = async (data) => {
    const user = await authService.register(data);
    setCurrentUser(user);
    setDataVersion((v) => v + 1);
    return user;
  };
  const logout = async () => {
    await authService.logout();
    setCurrentUser(null);
  };
  const switchPersona = async (newRole) => {
    const user = await authService.switchDemoRole(newRole);
    setCurrentUser(user);
    setDataVersion((v) => v + 1);
    return user;
  };
  const role = currentUser?.role || 'student';
  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        isAuthenticated: !!currentUser,
        isReady,
        dataVersion,
        login,
        register,
        logout,
        switchPersona,
        refreshData,
        isStudent: role === 'student',
        isEmployer: role === 'employer',
        isAdmin: role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
/** Re-render when cached server data changes (badges, counters). */
export const useDataChanged = () => {
  const [, setTick] = useState(0);
  useEffect(() => {
    const on = () => setTick((t) => t + 1);
    window.addEventListener('skillbridge:data-changed', on);
    return () => window.removeEventListener('skillbridge:data-changed', on);
  }, []);
};
