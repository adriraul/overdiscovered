import React from "react";
import type { GameConfig } from "../types/game";

interface GameSetupScreenProps {
  gameConfig: GameConfig;
  onUpdateConfig: (config: Partial<GameConfig>) => void;
  onStartGame: () => void;
  onBack: () => void;
}

const GameSetupScreen: React.FC<GameSetupScreenProps> = ({
  gameConfig,
  onUpdateConfig,
  onStartGame,
  onBack,
}) => {
  const handleSliderChange = (field: keyof GameConfig, value: number) => {
    const newConfig = { ...gameConfig, [field]: value };

    // Validar que la suma no exceda el total de jugadores
    if (field === "totalPlayers") {
      newConfig.undercoverCount = Math.min(
        newConfig.undercoverCount,
        value - 1
      );
      newConfig.mrWhiteCount = Math.min(
        newConfig.mrWhiteCount,
        value - newConfig.undercoverCount - 1
      );
    } else if (field === "undercoverCount") {
      newConfig.mrWhiteCount = Math.min(
        newConfig.mrWhiteCount,
        newConfig.totalPlayers - value - 1
      );
    }

    onUpdateConfig(newConfig);
  };

  const isValidConfig = () => {
    const total =
      gameConfig.undercoverCount +
      gameConfig.mrWhiteCount +
      gameConfig.citizenCount;
    return (
      gameConfig.totalPlayers >= 4 &&
      gameConfig.totalPlayers <= 20 &&
      gameConfig.undercoverCount >= 1 &&
      gameConfig.undercoverCount < gameConfig.citizenCount &&
      gameConfig.mrWhiteCount >= 0 &&
      total === gameConfig.totalPlayers
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Configuración del Juego
          </h1>
          <p className="text-gray-300">Define los parámetros de tu partida</p>
        </div>

        {/* Configuración */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-xl mb-8">
          {/* Total de jugadores */}
          <div className="mb-6">
            <label className="block text-white font-semibold mb-2">
              Total de jugadores: {gameConfig.totalPlayers}
            </label>
            <input
              type="range"
              min="4"
              max="20"
              value={gameConfig.totalPlayers}
              onChange={(e) =>
                handleSliderChange("totalPlayers", parseInt(e.target.value))
              }
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-sm text-gray-400 mt-1">
              <span>4</span>
              <span>20</span>
            </div>
          </div>

          {/* Número de Undercovers */}
          <div className="mb-6">
            <label className="block text-white font-semibold mb-2">
              Undercovers: {gameConfig.undercoverCount}
            </label>
            <input
              type="range"
              min="1"
              max={gameConfig.totalPlayers - 2}
              value={gameConfig.undercoverCount}
              onChange={(e) =>
                handleSliderChange("undercoverCount", parseInt(e.target.value))
              }
              className="w-full h-2 bg-red-700 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-sm text-gray-400 mt-1">
              <span>1</span>
              <span>{gameConfig.totalPlayers - 2}</span>
            </div>
          </div>

          {/* Número de Mr. White */}
          <div className="mb-6">
            <label className="block text-white font-semibold mb-2">
              Mr. White: {gameConfig.mrWhiteCount}
            </label>
            <input
              type="range"
              min="0"
              max={gameConfig.totalPlayers - gameConfig.undercoverCount - 1}
              value={gameConfig.mrWhiteCount}
              onChange={(e) =>
                handleSliderChange("mrWhiteCount", parseInt(e.target.value))
              }
              className="w-full h-2 bg-yellow-700 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-sm text-gray-400 mt-1">
              <span>0</span>
              <span>
                {gameConfig.totalPlayers - gameConfig.undercoverCount - 1}
              </span>
            </div>
          </div>

          {/* Resumen */}
          <div className="bg-gray-800/50 rounded-lg p-4">
            <h3 className="text-white font-semibold mb-2">
              Resumen de la configuración:
            </h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-400">
                  {gameConfig.citizenCount}
                </div>
                <div className="text-sm text-gray-300">Ciudadanos</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-400">
                  {gameConfig.undercoverCount}
                </div>
                <div className="text-sm text-gray-300">Undercovers</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-400">
                  {gameConfig.mrWhiteCount}
                </div>
                <div className="text-sm text-gray-300">Mr. White</div>
              </div>
            </div>
          </div>
        </div>

        {/* Botones */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={onBack}
            className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
          >
            ← Volver
          </button>
          <button
            onClick={onStartGame}
            disabled={!isValidConfig()}
            className={`font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 ${
              isValidConfig()
                ? "bg-green-600 hover:bg-green-700 text-white cursor-pointer"
                : "bg-gray-500 text-gray-300 cursor-not-allowed"
            }`}
          >
            🚀 Iniciar Juego
          </button>
        </div>

        {/* Validaciones */}
        {!isValidConfig() && (
          <div className="mt-4 text-center text-red-400 text-sm">
            {gameConfig.totalPlayers < 4 && <p>• Mínimo 4 jugadores</p>}
            {gameConfig.undercoverCount >= gameConfig.citizenCount && (
              <p>• Debe haber más ciudadanos que undercovers</p>
            )}
            {gameConfig.totalPlayers !==
              gameConfig.undercoverCount +
                gameConfig.mrWhiteCount +
                gameConfig.citizenCount && (
              <p>• La suma de roles debe igualar el total de jugadores</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GameSetupScreen;
