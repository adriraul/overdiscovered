import React from 'react';

interface HomeScreenProps {
  onStartGame: () => void;
  onShowRules: () => void;
  onShowSettings: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onStartGame, onShowRules, onShowSettings }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Logo y título principal */}
      <div className="text-center mb-16 animate-fade-in">
        <div className="mb-8">
          <h1 className="text-6xl md:text-8xl font-bold text-white mb-4 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
            UNDERCOVER
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto rounded-full"></div>
        </div>
        
        <p className="text-xl md:text-2xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
          Descubre quién está infiltrado entre los ciudadanos. 
          Da pistas, vota y elimina a los sospechosos antes de que sea demasiado tarde.
        </p>
      </div>

      {/* Botón principal de Jugar */}
      <div className="mb-12 animate-slide-up">
        <button
          onClick={onStartGame}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-12 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl text-2xl md:text-3xl animate-bounce-gentle"
        >
          🎮 JUGAR
        </button>
      </div>

      {/* Botones secundarios */}
      <div className="flex flex-col sm:flex-row gap-4 animate-slide-up">
        <button
          onClick={onShowRules}
          className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 flex items-center gap-2"
        >
          📖 Reglas
        </button>
        <button
          onClick={onShowSettings}
          className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 flex items-center gap-2"
        >
          ⚙️ Ajustes
        </button>
      </div>

      {/* Información adicional */}
      <div className="mt-16 text-center text-gray-400 animate-fade-in">
        <p className="text-sm">
          Para 4-20 jugadores • 15-30 minutos • Edad 12+
        </p>
      </div>
    </div>
  );
};

export default HomeScreen;
