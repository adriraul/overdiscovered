import React from 'react';
import GameLayout from '../components/GameLayout';
import Button from '../components/Button';
import Card from '../components/Card';

interface HomeScreenProps {
  onStartGame: () => void;
  onJoinGame: () => void;
  onShowRules: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({
  onStartGame,
  onJoinGame,
  onShowRules
}) => {
  return (
    <GameLayout
      title="🎮 OVERDISCOVERED"
      subtitle="¿Puedes descubrir quién está infiltrado entre los ciudadanos?"
      maxWidth="xl"
    >
      {/* Hero Section */}
      <Card variant="glass" className="text-center mb-8 p-8">
        <div className="mb-6">
          <div className="text-8xl mb-4 animate-bounce">🕵️</div>
          <h2 className="text-3xl font-bold text-white mb-4">
            El Juego de Deducción Social
          </h2>
          <p className="text-lg text-white/90 leading-relaxed">
            Únete a una partida emocionante donde deberás usar tu ingenio para descubrir 
            a los infiltrados o pasar desapercibido si eres uno de ellos.
          </p>
        </div>
      </Card>

      {/* Características del juego */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card variant="elevated" className="text-center p-6 hover-lift">
          <div className="text-4xl mb-4">👥</div>
          <h3 className="text-xl font-bold mb-2">Multiplayer</h3>
          <p className="text-gray-600">
            Juega con 4-12 jugadores en tiempo real
          </p>
        </Card>

        <Card variant="elevated" className="text-center p-6 hover-lift">
          <div className="text-4xl mb-4">🎭</div>
          <h3 className="text-xl font-bold mb-2">Roles Secretos</h3>
          <p className="text-gray-600">
            Ciudadanos, Undercover y Mr. White
          </p>
        </Card>

        <Card variant="elevated" className="text-center p-6 hover-lift">
          <div className="text-4xl mb-4">🧠</div>
          <h3 className="text-xl font-bold mb-2">Estrategia</h3>
          <p className="text-gray-600">
            Deduce, engaña y sobrevive
          </p>
        </Card>
      </div>

      {/* Botones principales */}
      <div className="space-y-4 mb-8">
        <Button
          variant="primary"
          size="large"
          fullWidth
          onClick={onStartGame}
          className="text-xl py-4 animate-pulse"
        >
          🚀 Crear Nueva Partida
        </Button>

        <Button
          variant="secondary"
          size="large"
          fullWidth
          onClick={onJoinGame}
          className="text-xl py-4"
        >
          🔗 Unirse a Partida
        </Button>

        <Button
          variant="accent"
          size="large"
          fullWidth
          onClick={onShowRules}
          className="text-xl py-4"
        >
          📖 Ver Reglas del Juego
        </Button>
      </div>

      {/* Estadísticas del juego */}
      <Card variant="outlined" className="text-center p-6">
        <h3 className="text-xl font-bold mb-4">🎯 Estadísticas del Juego</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">4-12</div>
            <div className="text-sm text-gray-600">Jugadores</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-secondary">3</div>
            <div className="text-sm text-gray-600">Roles</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-accent">∞</div>
            <div className="text-sm text-gray-600">Palabras</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-success">15-30</div>
            <div className="text-sm text-gray-600">Minutos</div>
          </div>
        </div>
      </Card>

      {/* Footer */}
      <div className="text-center mt-8 text-gray-500">
        <p className="text-sm">
          Desarrollado con ❤️ usando React, TypeScript y WebSockets
        </p>
        <p className="text-xs mt-2">
          Un juego de deducción social inspirado en "Undercover" y "Spyfall"
        </p>
      </div>
    </GameLayout>
  );
};

export default HomeScreen;
