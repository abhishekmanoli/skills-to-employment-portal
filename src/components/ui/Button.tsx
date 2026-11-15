import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'accent';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none select-none rounded-lg';

    const variants = {
      primary:
        'bg-brand-600 text-white hover:bg-blue-700 shadow-xs border border-transparent',
      secondary:
        'bg-white text-neutral-800 border border-neutral-200 hover:bg-neutral-50 hover:border-neutral-300 shadow-xs',
      outline:
        'bg-white text-neutral-800 border border-neutral-200 hover:bg-neutral-50 hover:border-neutral-300 shadow-xs',
      ghost:
        'bg-transparent text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 border border-transparent',
      danger:
        'bg-status-error text-white hover:bg-red-700 shadow-xs border border-transparent',
      success:
        'bg-status-success text-white hover:bg-green-700 shadow-xs border border-transparent',
      accent:
        'bg-neutral-900 text-white hover:bg-neutral-800 shadow-xs border border-transparent',
    };

    const sizes = {
      xs: 'text-xs px-2.5 py-1 gap-1.5 rounded-md h-7',
      sm: 'text-xs px-3 py-1.5 gap-1.5 rounded-md h-8 font-medium',
      md: 'text-sm px-3.5 py-2 gap-2 rounded-lg h-9 font-medium',
      lg: 'text-sm px-4 py-2.5 gap-2.5 rounded-lg h-10 font-semibold',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
        ) : (
          leftIcon && <span className="flex-shrink-0 text-current">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="flex-shrink-0 text-current">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
