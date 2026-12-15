import React, { useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './components/ui/Toast';
import { AppRoutes } from './routes/AppRoutes';
/** Shows server errors from background writes as toasts (NFR4: clear error messages). */
const SyncErrorToaster = () => {
  const { error } = useToast();
  useEffect(() => {
    const on = (e) => error(e.detail || 'Could not save. Please try again.', 'Not saved');
    window.addEventListener('skillbridge:sync-error', on);
    return () => window.removeEventListener('skillbridge:sync-error', on);
  }, [error]);
  return null;
};
const Shell = () => {
  const { isReady, dataVersion } = useAuth();
  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-sm text-neutral-500">
          <span className="w-4 h-4 rounded-full border-2 border-neutral-300 border-t-neutral-800 animate-spin" />
          Loading SkillBridge…
        </div>
      </div>
    );
  }
  // Remount pages after the server data is reloaded so they read fresh values.
  return <AppRoutes key={dataVersion} />;
};
const App = () => (
  <Router>
    <AuthProvider>
      <ToastProvider>
        <SyncErrorToaster />
        <Shell />
      </ToastProvider>
    </AuthProvider>
  </Router>
);
export default App;
