import React, { useState } from "react";
import type { Player } from "../types/game";

interface VotingScreenProps {
  players: Player[];
  currentRound: number;
  onEliminatePlayer: (playerId: number) => void;
}

const VotingScreen: React.FC<VotingScreenProps> = ({
  players,
  currentRound,
  onEliminatePlayer,
}) => {
  const [selectedPlayer, setSelectedPlayer] = useState<number | null>(null);
  const [showElimination, setShowElimination] = useState(false);

  const alivePlayers = players.filter((p) => p.isAlive);

  const handlePlayerSelect = (playerId: number) => {
    setSelectedPlayer(playerId);
  };

  const handleConfirmVote = () => {
    if (selectedPlayer) {
      setShowElimination(true);
    }
  };

  const handleEliminate = () => {
    if (selectedPlayer) {
      onEliminatePlayer(selectedPlayer);
    }
  };

  const getRoleDisplay = (role: string) => {
    switch (role) {
      case "citizen":
        return {
          text: "Ciudadano",
          color: "text-blue-400",
          bgColor: "bg-blue-600",
        };
      case "undercover":
        return {
          text: "Undercover",
          color: "text-red-400",
          bgColor: "bg-red-600",
        };
      case "mrWhite":
        return {
          text: "Mr. White",
          color: "text-yellow-400",
          bgColor: "bg-yellow-600",
        };
      default:
        return {
          text: "Desconocido",
          color: "text-gray-400",
          bgColor: "bg-gray-600",
        };
    }
  };

  if (showElimination) {
    const eliminatedPlayer = players.find((p) => p.id === selectedPlayer);
    const roleInfo = eliminatedPlayer
      ? getRoleDisplay(eliminatedPlayer.role)
      : null;

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
        <div className="max-w-2xl mx-auto">
          {/* Resultado de la votación */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">
              Resultado de la Votación
            </h1>
            <p className="text-gray-300">
              El jugador más votado ha sido eliminado
            </p>
          </div>

          {/* Tarjeta del jugador eliminado */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8">
            <div className="text-center">
              {/* Avatar del jugador eliminado */}
              <div className="w-24 h-24 bg-red-600 rounded-full mx-auto mb-6 flex items-center justify-center text-3xl font-bold text-white">
                {eliminatedPlayer?.id}
              </div>

              {/* Nombre del jugador */}
              <h2 className="text-3xl font-bold text-white mb-4">
                {eliminatedPlayer?.name}
              </h2>

              {/* Rol del jugador */}
              {roleInfo && (
                <div
                  className={`inline-block px-4 py-2 rounded-full ${roleInfo.bgColor} text-white font-semibold mb-6`}
                >
                  Era: {roleInfo.text}
                </div>
              )}

              {/* Palabra del jugador (si no es Mr. White) */}
              {eliminatedPlayer?.role !== "mrWhite" &&
                eliminatedPlayer?.word && (
                  <div className="bg-gray-800/50 rounded-lg p-4 mb-6">
                    <p className="text-gray-300 text-sm mb-2">
                      Su palabra era:
                    </p>
                    <p className="text-2xl font-bold text-white">
                      {eliminatedPlayer.word}
                    </p>
                  </div>
                )}

              {/* Botón para continuar */}
              <button
                onClick={handleEliminate}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
              >
                Continuar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Ronda {currentRound}: Votación
          </h1>
          <p className="text-gray-300">¿Quién crees que es el Undercover?</p>
        </div>

        {/* Instrucciones */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-xl mb-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-4">
              Instrucciones de votación:
            </h2>
            <div className="space-y-3 text-gray-300 text-lg">
              <p>• Selecciona al jugador que crees que es el Undercover</p>
              <p>• No puedes votarte a ti mismo</p>
              <p>• El jugador con más votos será eliminado</p>
              <p>• En caso de empate, el anfitrión decide</p>
            </div>
          </div>
        </div>

        {/* Grid de jugadores para votar */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-white mb-4 text-center">
            Selecciona al jugador a eliminar:
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {alivePlayers.map((player) => (
              <button
                key={player.id}
                onClick={() => handlePlayerSelect(player.id)}
                className={`p-4 rounded-lg border-2 transition-all duration-200 text-center ${
                  selectedPlayer === player.id
                    ? "border-red-400 bg-red-600/20 scale-105"
                    : "border-white/20 bg-white/10 hover:border-white/40 hover:bg-white/20"
                }`}
              >
                <div
                  className={`w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center text-xl font-bold ${
                    selectedPlayer === player.id
                      ? "bg-red-600 text-white"
                      : "bg-gradient-to-br from-blue-500 to-purple-600 text-white"
                  }`}
                >
                  {player.id}
                </div>
                <div className="text-white font-semibold mb-1">
                  {player.name}
                </div>
                <div className="text-xs text-gray-400">
                  {player.role === "citizen" && "Ciudadano"}
                  {player.role === "undercover" && "Undercover"}
                  {player.role === "mrWhite" && "Mr. White"}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Botón de confirmación */}
        <div className="text-center">
          <button
            onClick={handleConfirmVote}
            disabled={!selectedPlayer}
            className={`font-semibold py-4 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl text-xl ${
              selectedPlayer
                ? "bg-red-600 hover:bg-red-700 text-white cursor-pointer"
                : "bg-gray-500 text-gray-300 cursor-not-allowed"
            }`}
          >
            🗳️ Confirmar Voto
          </button>
        </div>

        {/* Información adicional */}
        <div className="mt-8 text-center text-gray-400 text-sm">
          <p>
            En la FASE 2 se implementará el sistema completo de votación con
            WebSockets
          </p>
        </div>
      </div>
    </div>
  );
};

export default VotingScreen;
