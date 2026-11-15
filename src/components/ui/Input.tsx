import React, { forwardRef, useState } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      label,
      helperText,
      error,
      leftIcon,
      rightIcon,
      id,
      disabled,
      required,
      containerClassName,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    const actualType = isPassword ? (showPassword ? 'text' : 'password') : type;

    return (
      <div className={cn('w-full flex flex-col gap-1', containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-neutral-700 flex items-center justify-between"
          >
            <span>
              {label}
              {required && <span className="text-status-error ml-1">*</span>}
            </span>
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3 flex items-center pointer-events-none text-neutral-400">
              {leftIcon}
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            type={actualType}
            disabled={disabled}
            className={cn(
              'w-full bg-white text-neutral-900 placeholder:text-neutral-400 text-xs sm:text-sm rounded-lg border transition-colors duration-150',
              'focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900',
              'h-9 py-2 px-3',
              leftIcon ? 'pl-9' : 'pl-3',
              rightIcon || isPassword ? 'pr-9' : 'pr-3',
              error
                ? 'border-status-error focus:border-status-error focus:ring-status-error'
                : 'border-neutral-200 hover:border-neutral-300',
              disabled && 'bg-neutral-50 text-neutral-400 cursor-not-allowed border-neutral-200',
              className
            )}
            {...props}
          />

          {isPassword ? (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
              className="absolute right-3 text-neutral-400 hover:text-neutral-600 transition-colors focus:outline-none"
            >
              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          ) : (
            rightIcon && (
              <div className="absolute right-3 flex items-center pointer-events-none text-neutral-400">
                {rightIcon}
              </div>
            )
          )}
        </div>

        {error ? (
          <div className="flex items-center gap-1.5 text-xs text-status-error mt-0.5">
            <AlertCircle className="w-3 h-3 flex-shrink-0" />
            <span>{error}</span>
          </div>
        ) : helperText ? (
          <p className="text-[11px] text-neutral-500 mt-0.5">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      label,
      helperText,
      error,
      id,
      disabled,
      required,
      rows = 4,
      containerClassName,
      ...props
    },
    ref
  ) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className={cn('w-full flex flex-col gap-1', containerClassName)}>
        {label && (
          <label
            htmlFor={textareaId}
            className="text-xs font-medium text-neutral-700 flex items-center justify-between"
          >
            <span>
              {label}
              {required && <span className="text-status-error ml-1">*</span>}
            </span>
          </label>
        )}

        <textarea
          id={textareaId}
          ref={ref}
          rows={rows}
          disabled={disabled}
          className={cn(
            'w-full bg-white text-neutral-900 placeholder:text-neutral-400 text-xs sm:text-sm rounded-lg border transition-colors duration-150',
            'focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 p-3',
            error
              ? 'border-status-error focus:border-status-error focus:ring-status-error'
              : 'border-neutral-200 hover:border-neutral-300',
            disabled && 'bg-neutral-50 text-neutral-400 cursor-not-allowed border-neutral-200',
            className
          )}
          {...props}
        />

        {error ? (
          <div className="flex items-center gap-1.5 text-xs text-status-error mt-0.5">
            <AlertCircle className="w-3 h-3 flex-shrink-0" />
            <span>{error}</span>
          </div>
        ) : helperText ? (
          <p className="text-[11px] text-neutral-500 mt-0.5">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  helperText?: string;
  error?: string;
  placeholder?: string;
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      label,
      options,
      helperText,
      error,
      id,
      disabled,
      required,
      placeholder,
      containerClassName,
      ...props
    },
    ref
  ) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className={cn('w-full flex flex-col gap-1', containerClassName)}>
        {label && (
          <label
            htmlFor={selectId}
            className="text-xs font-medium text-neutral-700 flex items-center justify-between"
          >
            <span>
              {label}
              {required && <span className="text-status-error ml-1">*</span>}
            </span>
          </label>
        )}

        <select
          id={selectId}
          ref={ref}
          disabled={disabled}
          className={cn(
            'w-full bg-white text-neutral-900 text-xs sm:text-sm rounded-lg border transition-colors duration-150',
            'focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 h-9 py-1.5 px-3 appearance-none',
            'bg-[url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%23737373%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E")] bg-[length:1.2rem_1.2rem] bg-[right_0.6rem_center] bg-no-repeat pr-8',
            error
              ? 'border-status-error focus:border-status-error focus:ring-status-error'
              : 'border-neutral-200 hover:border-neutral-300',
            disabled && 'bg-neutral-50 text-neutral-400 cursor-not-allowed border-neutral-200',
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>

        {error ? (
          <div className="flex items-center gap-1.5 text-xs text-status-error mt-0.5">
            <AlertCircle className="w-3 h-3 flex-shrink-0" />
            <span>{error}</span>
          </div>
        ) : helperText ? (
          <p className="text-[11px] text-neutral-500 mt-0.5">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Select.displayName = 'Select';
