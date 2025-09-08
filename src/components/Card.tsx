import React from 'react';

interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'glass' | 'elevated' | 'outlined';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
  padding?: 'none' | 'small' | 'medium' | 'large';
}

const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  size = 'medium',
  fullWidth = false,
  className = '',
  onClick,
  hoverable = false,
  padding = 'medium'
}) => {
  const baseClasses = 'card transition-all duration-300';
  
  const variantClasses = {
    default: 'bg-white shadow-md',
    glass: 'glass-effect',
    elevated: 'bg-white shadow-xl',
    outlined: 'bg-white border-2 border-light-gray shadow-sm'
  };
  
  const sizeClasses = {
    small: 'p-3',
    medium: 'p-6',
    large: 'p-8'
  };
  
  const paddingClasses = {
    none: 'p-0',
    small: 'p-4',
    medium: 'p-6',
    large: 'p-8'
  };
  
  const widthClasses = fullWidth ? 'w-full' : '';
  const hoverClasses = hoverable ? 'hover:transform hover:-translate-y-1 hover:shadow-lg cursor-pointer' : '';
  const clickableClasses = onClick ? 'cursor-pointer' : '';
  
  const allClasses = [
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    paddingClasses[padding],
    widthClasses,
    hoverClasses,
    clickableClasses,
    className
  ].filter(Boolean).join(' ');
  
  const handleClick = () => {
    if (onClick) {
      onClick();
    }
  };
  
  return (
    <div 
      className={allClasses}
      onClick={handleClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && handleClick() : undefined}
    >
      {children}
    </div>
  );
};

export default Card;
