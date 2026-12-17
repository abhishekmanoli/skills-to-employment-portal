import React, { forwardRef, useState } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { SelectMenu } from './SelectMenu';
import { cn } from '../../utils/cn';
export const Input = forwardRef(({ className, type = 'text', label, helperText, error, leftIcon, rightIcon, id, disabled, required, containerClassName, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    const actualType = isPassword ? (showPassword ? 'text' : 'password') : type;
    return (<div className={cn('w-full flex flex-col gap-1', containerClassName)}>
        {label && (<label htmlFor={inputId} className="text-xs font-medium text-neutral-700 flex items-center justify-between">
            <span>
              {label}
              {required && <span className="text-status-error ml-1">*</span>}
            </span>
          </label>)}

        <div className="relative flex items-center">
          {leftIcon && (<div className="absolute left-3 flex items-center pointer-events-none text-neutral-400">
              {leftIcon}
            </div>)}

          <input id={inputId} ref={ref} type={actualType} disabled={disabled} className={cn('w-full bg-white text-neutral-900 placeholder:text-neutral-400 text-xs sm:text-sm rounded-lg border transition-colors duration-150', 'focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900', 'h-9 py-2 px-3', leftIcon ? 'pl-9' : 'pl-3', rightIcon || isPassword ? 'pr-9' : 'pr-3', error
            ? 'border-status-error focus:border-status-error focus:ring-status-error'
            : 'border-neutral-200 hover:border-neutral-300', disabled && 'bg-neutral-50 text-neutral-400 cursor-not-allowed border-neutral-200', className)} {...props}/>

          {isPassword ? (<button type="button" onClick={() => setShowPassword(!showPassword)} tabIndex={-1} className="absolute right-3 text-neutral-400 hover:text-neutral-600 transition-colors focus:outline-none">
              {showPassword ? <EyeOff className="w-3.5 h-3.5"/> : <Eye className="w-3.5 h-3.5"/>}
            </button>) : (rightIcon && (<div className="absolute right-3 flex items-center pointer-events-none text-neutral-400">
                {rightIcon}
              </div>))}
        </div>

        {error ? (<div className="flex items-center gap-1.5 text-xs text-status-error mt-0.5">
            <AlertCircle className="w-3 h-3 flex-shrink-0"/>
            <span>{error}</span>
          </div>) : helperText ? (<p className="text-[11px] text-neutral-500 mt-0.5">{helperText}</p>) : null}
      </div>);
});
Input.displayName = 'Input';
export const Textarea = forwardRef(({ className, label, helperText, error, id, disabled, required, rows = 4, containerClassName, ...props }, ref) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    return (<div className={cn('w-full flex flex-col gap-1', containerClassName)}>
        {label && (<label htmlFor={textareaId} className="text-xs font-medium text-neutral-700 flex items-center justify-between">
            <span>
              {label}
              {required && <span className="text-status-error ml-1">*</span>}
            </span>
          </label>)}

        <textarea id={textareaId} ref={ref} rows={rows} disabled={disabled} className={cn('w-full bg-white text-neutral-900 placeholder:text-neutral-400 text-xs sm:text-sm rounded-lg border transition-colors duration-150', 'focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 p-3', error
            ? 'border-status-error focus:border-status-error focus:ring-status-error'
            : 'border-neutral-200 hover:border-neutral-300', disabled && 'bg-neutral-50 text-neutral-400 cursor-not-allowed border-neutral-200', className)} {...props}/>

        {error ? (<div className="flex items-center gap-1.5 text-xs text-status-error mt-0.5">
            <AlertCircle className="w-3 h-3 flex-shrink-0"/>
            <span>{error}</span>
          </div>) : helperText ? (<p className="text-[11px] text-neutral-500 mt-0.5">{helperText}</p>) : null}
      </div>);
});
Textarea.displayName = 'Textarea';
export const Select = forwardRef(({ className, label, options, helperText, error, id, disabled, required, placeholder, containerClassName, ...props }, ref) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    return (<div className={cn('w-full flex flex-col gap-1', containerClassName)}>
        {label && (<label htmlFor={selectId} className="text-xs font-medium text-neutral-700 flex items-center justify-between">
            <span>
              {label}
              {required && <span className="text-status-error ml-1">*</span>}
            </span>
          </label>)}

        <SelectMenu id={selectId} disabled={disabled} placeholder={placeholder} className={cn('w-full bg-white text-neutral-900 text-xs sm:text-sm rounded-full border h-9 py-1.5 px-3.5', error
            ? 'border-status-error'
            : 'border-neutral-200 hover:border-neutral-300', disabled && 'bg-neutral-50 text-neutral-400 border-neutral-200', className)} {...props}>
          {options.map((opt) => (<option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>))}
        </SelectMenu>

        {error ? (<div className="flex items-center gap-1.5 text-xs text-status-error mt-0.5">
            <AlertCircle className="w-3 h-3 flex-shrink-0"/>
            <span>{error}</span>
          </div>) : helperText ? (<p className="text-[11px] text-neutral-500 mt-0.5">{helperText}</p>) : null}
      </div>);
});
Select.displayName = 'Select';
