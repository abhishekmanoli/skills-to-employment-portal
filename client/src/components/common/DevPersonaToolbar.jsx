import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';

export const DevPersonaToolbar = ({ currentRole }) => {
  const { switchPersona } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [switching, setSwitching] = useState(false);

  // Prevent unintentional exposure in production builds unless explicitly enabled
  const isDevMode = Boolean(
    import.meta.env?.DEV || import.meta.env?.VITE_ENABLE_DEV_TOOLBAR === 'true'
  );
  if (!isDevMode) {
    return null;
  }

  const handleSwitch = async (newRole) => {
    if (switching) return;
    setSwitching(true);
    try {
      const user = await switchPersona(newRole);
      success(`Switched to ${user.name} (${newRole}).`, 'Demo Persona');
      if (newRole === 'student') navigate('/student/dashboard');
      else if (newRole === 'employer') navigate('/employer/dashboard');
      else if (newRole === 'admin') navigate('/admin/dashboard');
    } catch (err) {
      error(err.message || 'Demo persona switch failed. Ensure the backend is running.');
    } finally {
      setSwitching(false);
    }
  };

  const roleMeta = {
    student: { label: 'Student', dotColor: 'bg-emerald-400' },
    employer: { label: 'Employer', dotColor: 'bg-blue-400' },
    admin: { label: 'Admin', dotColor: 'bg-amber-400' },
  };

  const activeMeta = roleMeta[currentRole] || roleMeta.student;

  if (collapsed) {
    return (
      <div className="fixed bottom-4 right-4 z-50 animate-in fade-in duration-200">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-900/90 hover:bg-neutral-900 text-white text-xs shadow-lg backdrop-blur-md border border-neutral-700/60 transition-all hover:scale-105"
          title="Expand Demo Switcher"
        >
          <span className={`w-2 h-2 rounded-full ${activeMeta.dotColor}`} />
          <span className="font-medium text-[11px]">{activeMeta.label} View</span>
          <ChevronUp className="w-3 h-3 text-neutral-400 ml-0.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-2 duration-200">
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-900/90 text-white text-xs shadow-xl backdrop-blur-md border border-neutral-800">
        <div className="flex items-center gap-1.5 pr-1 border-r border-neutral-700/70">
          <Sparkles className="w-3 h-3 text-blue-400" />
          <span className="text-[11px] font-medium text-neutral-300">
            Preview: <strong className="text-white capitalize">{currentRole}</strong>
          </span>
        </div>

        <div className="flex items-center gap-1">
          {currentRole !== 'student' && (
            <button
              type="button"
              disabled={switching}
              onClick={() => handleSwitch('student')}
              className="px-2 py-0.5 rounded-full bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-neutral-200 text-[11px] transition-colors"
            >
              Student
            </button>
          )}

          {currentRole !== 'employer' && (
            <button
              type="button"
              disabled={switching}
              onClick={() => handleSwitch('employer')}
              className="px-2 py-0.5 rounded-full bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-neutral-200 text-[11px] transition-colors"
            >
              Employer
            </button>
          )}

          {currentRole !== 'admin' && (
            <button
              type="button"
              disabled={switching}
              onClick={() => handleSwitch('admin')}
              className="px-2 py-0.5 rounded-full bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-neutral-200 text-[11px] transition-colors"
            >
              Admin
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="ml-1 text-neutral-400 hover:text-white p-0.5 rounded transition-colors"
          title="Minimize to pill"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
