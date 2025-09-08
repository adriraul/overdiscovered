import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent' | 'success' | 'danger' | 'warning' | 'info';
  size?: 'small' | 'medium' | 'large';
  rounded?: boolean;
  className?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  size = 'medium',
  rounded = true,
  className = '',
  icon,
  iconPosition = 'left'
}) => {
  const baseClasses = 'badge inline-flex items-center font-semibold text-xs uppercase tracking-wide';
  
  const variantClasses = {
    primary: 'badge-primary',
    secondary: 'badge-secondary',
    accent: 'badge-accent',
    success: 'badge-success',
    danger: 'badge-danger',
    warning: 'badge-warning',
    info: 'badge-secondary'
  };
  
  const sizeClasses = {
    small: 'px-2 py-1 text-xs',
    medium: 'px-3 py-1.5 text-sm',
    large: 'px-4 py-2 text-base'
  };
  
  const roundedClasses = rounded ? 'rounded-full' : 'rounded-md';
  
  const allClasses = [
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    roundedClasses,
    className
  ].filter(Boolean).join(' ');
  
  return (
    <span className={allClasses}>
      {icon && iconPosition === 'left' && (
        <span className="mr-1.5">{icon}</span>
      )}
      
      <span>{children}</span>
      
      {icon && iconPosition === 'right' && (
        <span className="ml-1.5">{icon}</span>
      )}
    </span>
  );
};

export default Badge;
