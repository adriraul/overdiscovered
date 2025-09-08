import React from "react";
import GameLayout from "../components/GameLayout";
import Button from "../components/Button";
import Card from "../components/Card";

interface GameOverScreenProps {
  onNewGame: () => void;
  onBackToLobby: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({
  onNewGame,
  onBackToLobby,
}) => {
  return (
    <GameLayout
      title="🏆 Fin del Juego"
      subtitle="La partida ha terminado"
      maxWidth="2xl"
    >
      {/* Ganador */}
      <Card variant="elevated" className="text-center mb-6 p-8">
        <div className="text-8xl mb-6 animate-bounce">🏆</div>
        <h2 className="text-3xl font-bold mb-4 text-success">
          ¡Los Ciudadanos han Ganado!
        </h2>
        <p className="text-lg text-gray-700">
          Han logrado identificar y eliminar a todos los undercover
        </p>
      </Card>

      {/* Estadísticas del juego */}
      <Card variant="elevated" className="mb-6 p-6">
        <h3 className="text-xl font-bold mb-4">Estadísticas de la Partida</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-light rounded-lg">
            <div className="text-3xl font-bold text-primary">4</div>
            <div className="text-sm text-gray-600">Jugadores</div>
          </div>
          <div className="text-center p-4 bg-light rounded-lg">
            <div className="text-3xl font-bold text-secondary">2</div>
            <div className="text-sm text-gray-600">Rondas</div>
          </div>
          <div className="text-center p-4 bg-light rounded-lg">
            <div className="text-3xl font-bold text-accent">15:30</div>
            <div className="text-sm text-gray-600">Duración</div>
          </div>
          <div className="text-center p-4 bg-light rounded-lg">
            <div className="text-3xl font-bold text-success">3</div>
            <div className="text-sm text-gray-600">Sobrevivientes</div>
          </div>
        </div>
      </Card>

      {/* Palabras utilizadas */}
      <Card variant="elevated" className="mb-6 p-6">
        <h3 className="text-xl font-bold mb-4">Palabras Utilizadas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-success/10 border border-success rounded-lg">
            <h4 className="font-semibold text-success mb-2">👥 Palabra de Ciudadanos</h4>
            <div className="text-2xl font-bold text-success">CAFÉ</div>
          </div>
          <div className="p-4 bg-danger/10 border border-danger rounded-lg">
            <h4 className="font-semibold text-danger mb-2">🕵️ Palabra de Undercover</h4>
            <div className="text-2xl font-bold text-danger">TÉ</div>
          </div>
        </div>
      </Card>

      {/* Botones de acción */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button
          variant="primary"
          size="large"
          fullWidth
          onClick={onNewGame}
          className="text-xl py-4"
        >
          🎮 Nueva Partida
        </Button>

        <Button
          variant="secondary"
          size="large"
          fullWidth
          onClick={onBackToLobby}
          className="text-xl py-4"
        >
          🏠 Volver al Lobby
        </Button>
      </div>
    </GameLayout>
  );
};

export default GameOverScreen;
