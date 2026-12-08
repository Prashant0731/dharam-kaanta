import { ButtonHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'subtle' | 'danger' | 'ghost' | 'save' | 'print' | 'clear' | 'big-save' | 'big-print' | 'big-clear';
  size?: 'sm' | 'md' | 'lg' | 'sq';
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, className, disabled, children, ...props }, ref) => {
    // Map variants to custom CSS classes from reference design
    const variantClasses = {
      primary: 'btn-primary-override',
      subtle: 'btn-subtle-override',
      danger: 'btn-red',
      ghost: 'btn-ghost',
      save: 'btn-green',
      print: 'btn-purple',
      clear: 'btn-blue-clear',
      'big-save': 'btn-big-save',
      'big-print': 'btn-big-report',
      'big-clear': 'btn-big-clear',
    };
    
    // Map sizes to custom CSS classes
    const sizeClasses = {
      sm: 'btn-sm',
      md: 'btn-md',
      lg: 'btn-lg',
      sq: 'btn-sq',
    };

    const baseClass = 'btn-base';
    
    return (
      <button
        ref={ref}
        className={clsx(baseClass, variantClasses[variant] || variantClasses.primary, sizeClasses[size] || sizeClasses.md, className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg className="btn-spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
