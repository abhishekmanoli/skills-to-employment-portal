import React from 'react';
import { cn } from '../../utils/cn';
export const Card = ({ className, variant = 'default', noPadding = false, children, ...props }) => {
    const variants = {
        default: 'bg-white border border-transparent shadow-card',
        interactive: 'bg-white border border-transparent shadow-card hover:-translate-y-0.5 hover:shadow-elevated transition-all duration-200 cursor-pointer',
        flat: 'bg-neutral-50/70 border border-neutral-200/80',
        ghost: 'bg-transparent border border-transparent shadow-none',
    };
    return (<div className={cn('rounded-2xl transition-colors', variants[variant], !noPadding && 'p-5 sm:p-6', className)} {...props}>
      {children}
    </div>);
};
export const CardHeader = ({ className, children, ...props }) => {
    return (<div className={cn('flex flex-col space-y-1 mb-4', className)} {...props}>
      {children}
    </div>);
};
export const CardTitle = ({ className, children, ...props }) => {
    return (<h3 className={cn('text-sm sm:text-base font-semibold text-neutral-900 tracking-tight', className)} {...props}>
      {children}
    </h3>);
};
export const CardDescription = ({ className, children, ...props }) => {
    return (<p className={cn('text-xs text-neutral-500 leading-relaxed', className)} {...props}>
      {children}
    </p>);
};
export const CardContent = ({ className, children, ...props }) => {
    return (<div className={cn('space-y-4', className)} {...props}>
      {children}
    </div>);
};
export const CardFooter = ({ className, children, ...props }) => {
    return (<div className={cn('flex items-center justify-between pt-4 mt-4 border-t border-neutral-100 text-xs text-neutral-500', className)} {...props}>
      {children}
    </div>);
};
