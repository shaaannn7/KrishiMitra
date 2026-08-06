import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', label, error, leftIcon, rightIcon, id, style, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs md:text-sm font-semibold block"
            style={{ color: 'rgba(255,255,255,0.95)' }}
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center rounded-lg">
          {leftIcon && (
            <div className="absolute left-3 pointer-events-none flex items-center justify-center" style={{ color: 'rgba(255,255,255,0.5)' }}>
              {leftIcon}
            </div>
          )}
          <input
            id={inputId}
            type={type}
            ref={ref}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            className={cn(
              'flex h-11 w-full rounded-lg px-3 py-2 text-sm transition-all duration-150 outline-none',
              'focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              className
            )}
            style={{
              background: 'rgba(18, 42, 29, 0.5)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              color: '#F1F8F4',
              ...style
            }}
            {...props}
          />
          <style dangerouslySetInnerHTML={{__html: `
            input#${inputId}::placeholder {
              color: rgba(241, 248, 244, 0.55);
            }
          `}} />
          {rightIcon && (
            <div className="absolute right-3 flex items-center justify-center cursor-pointer" style={{ color: 'rgba(241,248,244,0.6)' }} aria-hidden="true">
              {rightIcon}
            </div>
          )}
        </div>
        {error && (
          <p id={`${inputId}-error`} role="alert" className="text-xs font-semibold text-rose-400 mt-1">
            {error}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input };
export default Input;
