import React from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'brand' | 'accent' | 'success' | 'warning' | 'danger' | 'outline';
  size?: 'xs' | 'sm' | 'md';
  hasDot?: boolean;
  onRemove?: () => void;
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  size = 'sm',
  hasDot = false,
  onRemove,
  children,
  ...props
}) => {
  const variants = {
    default: 'bg-neutral-100 text-neutral-700 border-neutral-200',
    brand: 'bg-blue-50 text-blue-700 border-blue-200',
    accent: 'bg-neutral-100 text-neutral-800 border-neutral-200',
    success: 'bg-green-50 text-green-700 border-green-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    outline: 'bg-white text-neutral-700 border-neutral-200',
  };

  const dotColors = {
    default: 'bg-neutral-400',
    brand: 'bg-blue-600',
    accent: 'bg-neutral-700',
    success: 'bg-green-600',
    warning: 'bg-amber-600',
    danger: 'bg-red-600',
    outline: 'bg-neutral-500',
  };

  const sizes = {
    xs: 'text-[10px] px-2 py-0.5 font-medium gap-1 rounded-md',
    sm: 'text-xs px-2.5 py-0.5 font-medium gap-1.5 rounded-md',
    md: 'text-xs px-3 py-1 font-medium gap-1.5 rounded-lg',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center border transition-colors select-none',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {hasDot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full flex-shrink-0',
            dotColors[variant]
          )}
        />
      )}
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 -mr-1 p-0.5 rounded hover:bg-black/5 focus:outline-none transition-colors"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
};
