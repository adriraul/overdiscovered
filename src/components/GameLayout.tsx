import React from 'react';

interface GameLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showHeader?: boolean;
  showBackButton?: boolean;
  onBack?: () => void;
  className?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  centered?: boolean;
}

const GameLayout: React.FC<GameLayoutProps> = ({
  children,
  title,
  subtitle,
  showHeader = true,
  showBackButton = false,
  onBack,
  className = '',
  maxWidth = 'lg',
  centered = true
}) => {
  const getMaxWidthClasses = () => {
    switch (maxWidth) {
      case 'sm':
        return 'max-w-sm';
      case 'md':
        return 'max-w-md';
      case 'lg':
        return 'max-w-2xl';
      case 'xl':
        return 'max-w-4xl';
      case '2xl':
        return 'max-w-6xl';
      case 'full':
        return 'max-w-full';
      default:
        return 'max-w-2xl';
    }
  };

  const getCenteredClasses = () => {
    return centered ? 'mx-auto' : '';
  };

  return (
    <div className="game-container min-h-screen">
      {/* Fondo animado */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 animate-pulse"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-secondary/10 to-accent/10 animate-float"></div>
      </div>

      {/* Contenido principal */}
      <div className={`w-full ${getMaxWidthClasses()} ${getCenteredClasses()} ${className}`}>
        {/* Header */}
        {showHeader && (
          <div className="game-header mb-8 animate-fade-in">
            {showBackButton && (
              <button
                onClick={onBack}
                className="button button-outline button-small mb-4 hover:button-primary transition-all"
              >
                ← Volver
              </button>
            )}
            
            {title && (
              <h1 className="game-title animate-scale-in">
                {title}
              </h1>
            )}
            
            {subtitle && (
              <p className="game-subtitle animate-fade-in" style={{ animationDelay: '0.2s' }}>
                {subtitle}
              </p>
            )}
          </div>
        )}

        {/* Contenido de la pantalla */}
        <div className="screen animate-scale-in" style={{ animationDelay: '0.1s' }}>
          {children}
        </div>
      </div>

      {/* Decoraciones flotantes */}
      <div className="fixed top-10 left-10 text-6xl opacity-10 animate-float" style={{ animationDelay: '0s' }}>
        🎮
      </div>
      <div className="fixed top-20 right-20 text-4xl opacity-10 animate-float" style={{ animationDelay: '1s' }}>
        🎯
      </div>
      <div className="fixed bottom-20 left-20 text-5xl opacity-10 animate-float" style={{ animationDelay: '2s' }}>
        🏆
      </div>
      <div className="fixed bottom-10 right-10 text-3xl opacity-10 animate-float" style={{ animationDelay: '3s' }}>
        ⭐
      </div>
    </div>
  );
};

export default GameLayout;
