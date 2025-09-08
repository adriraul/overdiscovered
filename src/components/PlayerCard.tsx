import React from 'react';
import type { Player } from '../types/game';
import Badge from './Badge';

interface PlayerCardProps {
  player: Player;
  isCurrentPlayer?: boolean;
  isEliminated?: boolean;
  showRole?: boolean;
  showWord?: boolean;
  onClick?: () => void;
  className?: string;
  variant?: 'default' | 'compact' | 'detailed';
  showVoteCount?: number;
  isVotedFor?: boolean;
  canVote?: boolean;
  onVote?: () => void;
}

const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  isCurrentPlayer = false,
  isEliminated = false,
  showRole = false,
  showWord = false,
  onClick,
  className = '',
  variant = 'default',
  showVoteCount,
  isVotedFor = false,
  canVote = false,
  onVote
}) => {
  const getPlayerInitials = (name: string): string => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleColor = (role: string): string => {
    switch (role) {
      case 'citizen':
        return 'success';
      case 'undercover':
        return 'danger';
      case 'mrWhite':
        return 'warning';
      default:
        return 'primary';
    }
  };

  const getRoleIcon = (role: string): string => {
    switch (role) {
      case 'citizen':
        return '👥';
      case 'undercover':
        return '🕵️';
      case 'mrWhite':
        return '🤍';
      default:
        return '👤';
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'compact':
        return 'p-3';
      case 'detailed':
        return 'p-6';
      default:
        return 'p-4';
    }
  };

  const cardClasses = [
    'player-card',
    getVariantClasses(),
    isCurrentPlayer ? 'current' : '',
    isEliminated ? 'eliminated' : '',
    onClick ? 'cursor-pointer' : '',
    className
  ].filter(Boolean).join(' ');

  const handleCardClick = () => {
    if (onClick && !isEliminated) {
      onClick();
    }
  };

  const handleVoteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onVote && canVote && !isEliminated) {
      onVote();
    }
  };

  return (
    <div 
      className={cardClasses}
      onClick={handleCardClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {/* Header con avatar y estado */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className={`player-avatar ${isCurrentPlayer ? 'ring-4 ring-accent ring-offset-2' : ''}`}>
            {getPlayerInitials(player.name)}
          </div>
          
          <div className="flex flex-col">
            <h3 className="player-name flex items-center gap-2">
              {player.name}
              {isCurrentPlayer && (
                <Badge variant="accent" size="small">
                  TÚ
                </Badge>
              )}
              {player.isHost && (
                <Badge variant="primary" size="small">
                  🏠 HOST
                </Badge>
              )}
            </h3>
            
            {showRole && (
              <div className="flex items-center gap-1 mt-1">
                <span className="text-sm text-gray-500">
                  {getRoleIcon(player.role)} {player.role}
                </span>
                <Badge variant={getRoleColor(player.role) as any} size="small">
                  {player.role}
                </Badge>
              </div>
            )}
          </div>
        </div>

        {/* Estado del jugador */}
        <div className="flex flex-col items-end">
          {isEliminated && (
            <Badge variant="danger" size="small">
              ❌ Eliminado
            </Badge>
          )}
          
          {showVoteCount !== undefined && (
            <Badge variant="secondary" size="small">
              🗳️ {showVoteCount}
            </Badge>
          )}
        </div>
      </div>

      {/* Información adicional para variante detailed */}
      {variant === 'detailed' && (
        <div className="space-y-2">
          {showWord && player.word && (
            <div className="bg-light p-2 rounded-md">
              <span className="text-sm font-medium text-gray-600">Palabra:</span>
              <span className="ml-2 font-semibold text-primary">{player.word}</span>
            </div>
          )}
          
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>ID: {player.id.toString().slice(-8)}</span>
            <span>Estado: {player.isAlive ? '🟢 Vivo' : '🔴 Eliminado'}</span>
          </div>
        </div>
      )}

      {/* Botón de voto */}
      {canVote && !isEliminated && (
        <div className="mt-3">
          <button
            onClick={handleVoteClick}
            className={`w-full button button-small transition-all ${
              isVotedFor 
                ? 'button-danger' 
                : 'button-outline hover:button-primary'
            }`}
          >
            {isVotedFor ? '🗳️ Votado' : '🗳️ Votar'}
          </button>
        </div>
      )}

      {/* Indicadores visuales */}
      {isCurrentPlayer && (
        <div className="absolute top-2 right-2 animate-pulse">
          <span className="text-2xl">⭐</span>
        </div>
      )}
      
      {isVotedFor && !isEliminated && (
        <div className="absolute top-2 left-2 animate-bounce">
          <span className="text-2xl">🗳️</span>
        </div>
      )}
    </div>
  );
};

export default PlayerCard;
