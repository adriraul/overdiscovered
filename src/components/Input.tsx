import React, { forwardRef } from 'react';

interface InputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
  placeholder?: string;
  value?: string | number;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  disabled?: boolean;
  required?: boolean;
  maxLength?: number;
  minLength?: number;
  pattern?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  className?: string;
  label?: string;
  error?: string;
  success?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({
  type = 'text',
  placeholder,
  value,
  onChange,
  onBlur,
  onFocus,
  disabled = false,
  required = false,
  maxLength,
  minLength,
  pattern,
  autoComplete,
  autoFocus = false,
  className = '',
  label,
  error,
  success,
  icon,
  iconPosition = 'left',
  fullWidth = false
}, ref) => {
  const baseClasses = 'input transition-all duration-300';
  const widthClasses = fullWidth ? 'w-full' : '';
  const errorClasses = error ? 'border-danger shadow-danger/20' : '';
  const successClasses = success ? 'border-success shadow-success/20' : '';
  const iconClasses = icon ? (iconPosition === 'left' ? 'pl-12' : 'pr-12') : '';
  
  const allClasses = [
    baseClasses,
    widthClasses,
    errorClasses,
    successClasses,
    iconClasses,
    className
  ].filter(Boolean).join(' ');
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onChange) {
      onChange(e.target.value);
    }
  };
  
  return (
    <div className={`${fullWidth ? 'w-full' : ''}`}>
      {label && (
        <label className="block text-sm font-medium text-dark mb-2">
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        {icon && iconPosition === 'left' && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
            {icon}
          </div>
        )}
        
        <input
          ref={ref}
          type={type}
          className={allClasses}
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          onBlur={onBlur}
          onFocus={onFocus}
          disabled={disabled}
          required={required}
          maxLength={maxLength}
          minLength={minLength}
          pattern={pattern}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
        />
        
        {icon && iconPosition === 'right' && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
            {icon}
          </div>
        )}
      </div>
      
      {error && (
        <p className="text-danger text-sm mt-1 flex items-center">
          <span className="mr-1">⚠️</span>
          {error}
        </p>
      )}
      
      {success && (
        <p className="text-success text-sm mt-1 flex items-center">
          <span className="mr-1">✅</span>
          {success}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
