import React from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  onClose?: () => void;
}

export const Alert: React.FC<AlertProps> = ({
  className,
  variant = 'info',
  title,
  onClose,
  children,
  ...props
}) => {
  const icons = {
    info: <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />,
    success: <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />,
    error: <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />,
  };

  const variants = {
    info: 'bg-blue-50/60 border-blue-200/80 text-blue-900',
    success: 'bg-green-50/60 border-green-200/80 text-green-900',
    warning: 'bg-amber-50/60 border-amber-200/80 text-amber-900',
    error: 'bg-red-50/60 border-red-200/80 text-red-900',
  };

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2.5 p-3 rounded-lg border text-xs leading-relaxed transition-colors',
        variants[variant],
        className
      )}
      {...props}
    >
      {icons[variant]}
      <div className="flex-1">
        {title && <h5 className="font-semibold text-xs mb-0.5">{title}</h5>}
        <div className="opacity-90">{children}</div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          type="button"
          className="text-current opacity-50 hover:opacity-100 p-0.5 rounded transition-opacity"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
