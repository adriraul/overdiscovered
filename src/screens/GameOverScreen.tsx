import React from "react";
import type { Player, WordPair } from "../types/game";

interface GameOverScreenProps {
  players: Player[];
  wordPair: WordPair;
  winner: string;
  onPlayAgain: () => void;
  onNewGame: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({
  players,
  wordPair,
  winner,
  onPlayAgain,
  onNewGame,
}) => {
  const getWinnerDisplay = (winner: string) => {
    switch (winner) {
      case "citizen":
        return {
          text: "¡Victoria de los Ciudadanos!",
          color: "text-blue-400",
          bgColor: "bg-blue-600",
        };
      case "undercover":
        return {
          text: "¡Los Undercover ganan!",
          color: "text-red-400",
          bgColor: "bg-red-600",
        };
      case "mrWhite":
        return {
          text: "¡Mr. White gana!",
          color: "text-yellow-400",
          bgColor: "bg-yellow-600",
        };
      default:
        return {
          text: "Fin del juego",
          color: "text-gray-400",
          bgColor: "bg-gray-600",
        };
    }
  };

  const winnerInfo = getWinnerDisplay(winner);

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Banner de victoria */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            {winnerInfo.text}
          </h1>
          <div className="w-32 h-2 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto rounded-full"></div>
        </div>

        {/* Par de palabras */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-6">
              Las palabras de esta partida eran:
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-blue-600/20 border border-blue-400/30 rounded-lg p-6">
                <h3 className="text-xl font-bold text-blue-400 mb-2">
                  Ciudadanos
                </h3>
                <p className="text-4xl font-bold text-white">
                  {wordPair.citizen}
                </p>
                <p className="text-blue-200 text-sm mt-2">
                  {wordPair.category}
                </p>
              </div>
              <div className="bg-red-600/20 border border-red-400/30 rounded-lg p-6">
                <h3 className="text-xl font-bold text-red-400 mb-2">
                  Undercovers
                </h3>
                <p className="text-4xl font-bold text-white">
                  {wordPair.undercover}
                </p>
                <p className="text-red-200 text-sm mt-2">{wordPair.category}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Resumen de jugadores */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Resumen de la partida:
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {players.map((player) => {
              const roleInfo = getRoleDisplay(player.role);
              return (
                <div
                  key={player.id}
                  className={`p-4 rounded-lg border-2 ${
                    player.isAlive
                      ? "border-green-400 bg-green-600/20"
                      : "border-red-400 bg-red-600/20"
                  }`}
                >
                  <div className="text-center">
                    <div
                      className={`w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center text-lg font-bold ${
                        player.isAlive ? "bg-green-600" : "bg-red-600"
                      } text-white`}
                    >
                      {player.id}
                    </div>
                    <div className="text-white font-semibold mb-1">
                      {player.name}
                    </div>
                    <div
                      className={`inline-block px-2 py-1 rounded-full text-xs ${roleInfo.bgColor} text-white mb-2`}
                    >
                      {roleInfo.text}
                    </div>
                    <div className="text-xs text-gray-400">
                      {player.isAlive ? "Sobrevivió" : "Eliminado"}
                    </div>
                    {player.word && (
                      <div className="text-xs text-gray-300 mt-1">
                        Palabra: {player.word}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Estadísticas */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Estadísticas:
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-400">
                {players.filter((p) => p.role === "citizen").length}
              </div>
              <div className="text-sm text-gray-300">Ciudadanos</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-400">
                {players.filter((p) => p.role === "undercover").length}
              </div>
              <div className="text-sm text-gray-300">Undercovers</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-yellow-400">
                {players.filter((p) => p.role === "mrWhite").length}
              </div>
              <div className="text-sm text-gray-300">Mr. White</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-400">
                {players.filter((p) => p.isAlive).length}
              </div>
              <div className="text-sm text-gray-300">Sobrevivientes</div>
            </div>
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={onPlayAgain}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl text-xl"
          >
            🔄 Revancha
          </button>
          <button
            onClick={onNewGame}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl text-xl"
          >
            🎮 Nueva Partida
          </button>
        </div>

        {/* Información adicional */}
        <div className="mt-8 text-center text-gray-400 text-sm">
          <p>
            En la FASE 2 se implementarán más estadísticas y funcionalidades
            avanzadas
          </p>
        </div>
      </div>
    </div>
  );
};

export default GameOverScreen;
