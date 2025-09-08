import React, { useState } from "react";
import GameLayout from "../components/GameLayout";
import Button from "../components/Button";
import Card from "../components/Card";

interface RoomWaitingScreenProps {
  roomCode: string;
  onBack: () => void;
  onGameStarted: () => void;
}

const RoomWaitingScreen: React.FC<RoomWaitingScreenProps> = ({
  roomCode,
  onBack,
  onGameStarted,
}) => {
  const [players] = useState([
    { id: 1, name: "Host", isHost: true },
    { id: 2, name: "Jugador 2", isHost: false },
    { id: 3, name: "Jugador 3", isHost: false },
  ]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
  };

  return (
    <GameLayout
      title="⏳ Sala de Espera"
      subtitle="Esperando a que todos se unan"
      showBackButton
      onBack={onBack}
      maxWidth="2xl"
    >
      {/* Código de la sala */}
      <Card variant="elevated" className="text-center mb-6 p-8">
        <div className="text-6xl mb-4">🔑</div>
        <h2 className="text-2xl font-bold mb-4">Código de la Sala</h2>
        <div className="text-4xl font-mono font-bold text-primary mb-4 tracking-widest">
          {roomCode}
        </div>
        <p className="text-gray-600 mb-4">
          Comparte este código con otros jugadores para que se unan
        </p>
        <Button
          variant="outline"
          size="large"
          onClick={handleCopyCode}
          className="text-lg py-3"
        >
          📋 Copiar Código
        </Button>
      </Card>

      {/* Lista de jugadores */}
      <Card variant="elevated" className="mb-6 p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          👥 Jugadores ({players.length}/4)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {players.map((player) => (
            <div
              key={player.id}
              className={`p-4 rounded-lg border-2 transition-all ${
                player.isHost
                  ? "border-primary bg-primary/10"
                  : "border-light-gray bg-light"
              }`}
            >
              <div className="text-center">
                <div
                  className={`w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-bold ${
                    player.isHost
                      ? "bg-primary text-white"
                      : "bg-light-gray text-gray-500"
                  }`}
                >
                  {player.name.charAt(0).toUpperCase()}
                </div>
                <h4
                  className={`font-semibold ${
                    player.isHost ? "text-primary" : "text-gray-700"
                  }`}
                >
                  {player.name}
                </h4>
                {player.isHost && (
                  <div className="mt-2">
                    <span className="inline-block px-2 py-1 text-xs font-medium bg-primary text-white rounded-full">
                      🏠 HOST
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Botón de iniciar */}
      <div className="text-center">
        <Button
          variant="primary"
          size="large"
          fullWidth
          onClick={onGameStarted}
          disabled={players.length < 2}
          className="text-xl py-4"
        >
          🚀 Iniciar Juego
        </Button>
        <p className="text-sm text-gray-500 mt-2">
          Necesitas al menos 2 jugadores para comenzar
        </p>
      </div>
    </GameLayout>
  );
};

export default RoomWaitingScreen;
