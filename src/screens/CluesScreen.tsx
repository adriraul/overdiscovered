import React from 'react';
import type { Player } from '../types/game';

interface CluesScreenProps {
  players: Player[];
  currentRound: number;
  onStartVoting: () => void;
}

const CluesScreen: React.FC<CluesScreenProps> = ({
  players,
  currentRound,
  onStartVoting,
}) => {
  const alivePlayers = players.filter(p => p.isAlive);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Ronda {currentRound}: Fase de Pistas
          </h1>
          <p className="text-gray-300">
            Cada jugador da una pista sobre su palabra
          </p>
        </div>

        {/* Información de la ronda */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-xl mb-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-4">
              Instrucciones para esta ronda:
            </h2>
            <div className="space-y-3 text-gray-300 text-lg">
              <p>• Los jugadores se turnan para dar pistas</p>
              <p>• Las pistas deben ser sobre la palabra asignada</p>
              <p>• Los undercovers deben ser sutiles para no ser descubiertos</p>
              <p>• Mr. White debe improvisar sin conocer la palabra</p>
            </div>
          </div>
        </div>

        {/* Lista de jugadores vivos */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-white mb-4 text-center">
            Jugadores en esta ronda ({alivePlayers.length})
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {alivePlayers.map((player) => (
              <div
                key={player.id}
                className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-4 text-center"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-3 flex items-center justify-center text-xl font-bold text-white">
                  {player.id}
                </div>
                <div className="text-white font-semibold mb-1">
                  {player.name}
                </div>
                <div className="text-xs text-gray-400">
                  {player.role === 'citizen' && 'Ciudadano'}
                  {player.role === 'undercover' && 'Undercover'}
                  {player.role === 'mrWhite' && 'Mr. White'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Nota sobre pistas */}
        <div className="bg-blue-600/20 border border-blue-400/30 rounded-lg p-6 mb-8">
          <div className="text-center">
            <h3 className="text-xl font-bold text-blue-400 mb-2">
              💡 Sobre las pistas:
            </h3>
            <p className="text-blue-200">
              En esta versión MVP, las pistas se dan de viva voz. 
              Los jugadores se turnan para hablar y dar pistas sobre su palabra.
              El anfitrión puede controlar el flujo de la conversación.
            </p>
          </div>
        </div>

        {/* Botón para continuar */}
        <div className="text-center">
          <button
            onClick={onStartVoting}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl text-xl"
          >
            🗳️ Comenzar Votación
          </button>
        </div>

        {/* Información adicional */}
        <div className="mt-8 text-center text-gray-400 text-sm">
          <p>
            En la FASE 2 se implementará el sistema completo de pistas con WebSockets
          </p>
        </div>
      </div>
    </div>
  );
};

export default CluesScreen;
