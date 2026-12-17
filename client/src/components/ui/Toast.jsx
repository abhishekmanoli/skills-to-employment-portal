import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '../../utils/cn';
const ToastContext = createContext(undefined);
export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);
    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);
    const toast = useCallback(({ type, title, message, duration = 3500 }) => {
        const id = Math.random().toString(36).substring(2, 9);
        const newToast = { id, type, title, message, duration };
        setToasts((prev) => [...prev, newToast]);
        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }
    }, [removeToast]);
    const success = useCallback((message, title) => toast({ type: 'success', title, message }), [toast]);
    const error = useCallback((message, title) => toast({ type: 'error', title, message }), [toast]);
    const warning = useCallback((message, title) => toast({ type: 'warning', title, message }), [toast]);
    const info = useCallback((message, title) => toast({ type: 'info', title, message }), [toast]);
    const icons = {
        success: <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5"/>,
        error: <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5"/>,
        warning: <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5"/>,
        info: <Info className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5"/>,
    };
    return (<ToastContext.Provider value={{ toast, success, error, warning, info, removeToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (<div key={t.id} className={cn('pointer-events-auto flex items-start gap-2.5 bg-white p-3.5 rounded-lg shadow-card border border-neutral-200', 'transform transition-all animate-in slide-in-from-bottom-2 duration-150')}>
            {icons[t.type]}
            <div className="flex-1 min-w-0">
              {t.title && <h5 className="text-xs font-semibold text-neutral-900 mb-0.5">{t.title}</h5>}
              <p className="text-xs text-neutral-600 leading-normal">{t.message}</p>
            </div>
            <button onClick={() => removeToast(t.id)} className="text-neutral-400 hover:text-neutral-700 p-0.5 rounded transition-colors">
              <X className="w-3.5 h-3.5"/>
            </button>
          </div>))}
      </div>
    </ToastContext.Provider>);
};
export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};
