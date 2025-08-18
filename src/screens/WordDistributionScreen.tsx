import React, { useState } from "react";
import type { Player, WordPair } from "../types/game";

interface WordDistributionScreenProps {
  players: Player[];
  wordPair: WordPair;
  onWordSeen: (playerId: number) => void;
  onStartClues: () => void;
}

const WordDistributionScreen: React.FC<WordDistributionScreenProps> = ({
  players,
  onWordSeen,
  onStartClues,
}) => {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [showWord, setShowWord] = useState(false);
  const [wordSeenCount, setWordSeenCount] = useState(0);

  const currentPlayer = players[currentPlayerIndex];
  const isLastPlayer = currentPlayerIndex === players.length - 1;

  const handleShowWord = () => {
    setShowWord(true);
    onWordSeen(currentPlayer.id);
    setWordSeenCount((prev) => prev + 1);
  };

  const handleNextPlayer = () => {
    if (isLastPlayer) {
      // Todos han visto su palabra, ir a la siguiente fase
      onStartClues();
    } else {
      // Pasar al siguiente jugador
      setCurrentPlayerIndex((prev) => prev + 1);
      setShowWord(false);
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

  const roleInfo = getRoleDisplay(currentPlayer.role);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Reparto de Palabras
          </h1>
          <p className="text-gray-300">
            Pasa el dispositivo al {currentPlayer.name}
          </p>
          <div className="mt-4 text-sm text-gray-400">
            {wordSeenCount} de {players.length} jugadores han visto su palabra
          </div>
        </div>

        {/* Tarjeta del jugador actual */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8">
          <div className="text-center">
            {/* Avatar del jugador */}
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-6 flex items-center justify-center text-3xl font-bold text-white">
              {currentPlayer.id}
            </div>

            {/* Nombre del jugador */}
            <h2 className="text-3xl font-bold text-white mb-4">
              {currentPlayer.name}
            </h2>

            {/* Rol del jugador */}
            <div
              className={`inline-block px-4 py-2 rounded-full ${roleInfo.bgColor} text-white font-semibold mb-6`}
            >
              {roleInfo.text}
            </div>

            {/* Botón para mostrar palabra */}
            {!showWord ? (
              <button
                onClick={handleShowWord}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl text-xl"
              >
                👁️ Toca para descubrir tu palabra
              </button>
            ) : (
              <div className="space-y-6">
                {/* Palabra o mensaje */}
                {currentPlayer.role === "mrWhite" ? (
                  <div className="bg-yellow-600/20 border border-yellow-400/30 rounded-lg p-6">
                    <p className="text-2xl font-bold text-yellow-400 mb-2">
                      ¡Eres Mr. White!
                    </p>
                    <p className="text-yellow-200 text-lg">
                      No tienes palabra. ¡Improvisa y confunde a los demás!
                    </p>
                  </div>
                ) : (
                  <div className="bg-blue-600/20 border border-blue-400/30 rounded-lg p-6">
                    <p className="text-2xl font-bold text-blue-400 mb-2">
                      Tu palabra es:
                    </p>
                    <p className="text-6xl font-bold text-white mb-2">
                      {currentPlayer.word}
                    </p>
                    <p className="text-blue-200 text-lg">
                      {currentPlayer.role === "citizen"
                        ? "Comparte esta palabra con los otros ciudadanos"
                        : "No dejes que descubran tu palabra real"}
                    </p>
                  </div>
                )}

                {/* Botón para continuar */}
                <button
                  onClick={handleNextPlayer}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
                >
                  {isLastPlayer
                    ? "🚀 Comenzar Ronda 1"
                    : "→ Pasar al siguiente jugador"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Lista de jugadores */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {players.map((player, index) => (
            <div
              key={player.id}
              className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                index === currentPlayerIndex
                  ? "border-blue-400 bg-blue-600/20"
                  : index < currentPlayerIndex
                  ? "border-green-400 bg-green-600/20"
                  : "border-gray-600 bg-gray-600/20"
              }`}
            >
              <div className="text-center">
                <div
                  className={`w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center text-lg font-bold ${
                    index === currentPlayerIndex
                      ? "bg-blue-600 text-white"
                      : index < currentPlayerIndex
                      ? "bg-green-600 text-white"
                      : "bg-gray-600 text-gray-300"
                  }`}
                >
                  {player.id}
                </div>
                <div className="text-sm font-semibold text-white mb-1">
                  {player.name}
                </div>
                <div className="text-xs text-gray-400">
                  {index === currentPlayerIndex
                    ? "En turno"
                    : index < currentPlayerIndex
                    ? "Completado"
                    : "Pendiente"}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WordDistributionScreen;
