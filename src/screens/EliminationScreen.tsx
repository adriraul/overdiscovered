import React, { useEffect, useMemo, useState } from "react";
import { getSocket } from "../services/socket";

interface Player {
  id: string;
  name: string;
  role: string;
  isAlive: boolean;
  word?: string;
}

interface EliminationScreenProps {
  onNextPhase: () => void;
  onGameOver: () => void;
}

const EliminationScreen: React.FC<EliminationScreenProps> = ({
  onNextPhase,
  onGameOver,
}) => {
  const socket = useMemo(() => getSocket(), []);
  const [eliminatedPlayer, setEliminatedPlayer] = useState<Player | null>(null);
  const [remainingPlayers, setRemainingPlayers] = useState<Player[]>([]);
  const [gameResult, setGameResult] = useState<{
    isGameOver: boolean;
    winner: string | null;
    reason: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [countdown, setCountdown] = useState(5);

  // Contar jugadores por rol
  const roleCounts = useMemo(() => {
    const counts = { citizens: 0, undercovers: 0, mrWhite: 0 };
    remainingPlayers.forEach((player) => {
      if (player.role === "citizen") counts.citizens++;
      else if (player.role === "undercover") counts.undercovers++;
      else if (player.role === "mrWhite") counts.mrWhite++;
    });
    return counts;
  }, [remainingPlayers]);

  useEffect(() => {
    console.log(
      "💀 EliminationScreen: Componente montado, configurando listeners"
    );

    const onEliminationResult = (payload: any) => {
      console.log(
        "💀 EliminationScreen: Resultado de eliminación recibido:",
        payload
      );
      if (payload.eliminatedPlayer) {
        setEliminatedPlayer(payload.eliminatedPlayer);
        setRemainingPlayers(payload.remainingPlayers || []);
        setIsLoading(false);
      }
    };

    const onGameResult = (payload: any) => {
      console.log(
        "🏆 EliminationScreen: Resultado del juego recibido:",
        payload
      );
      setGameResult({
        isGameOver: true,
        winner: payload.winner,
        reason: payload.reason,
      });
    };

    const onVotingContinued = (payload: any) => {
      console.log("🔄 EliminationScreen: Votación continuada:", payload);
      // Continuar a la siguiente fase de votación
      onNextPhase();
    };

    const onGameOver = (payload: any) => {
      console.log("🏆 EliminationScreen: Juego terminado:", payload);
      // Pasar directamente a la pantalla de fin del juego
      if (payload.gameResult) {
        setGameResult({
          isGameOver: true,
          winner: payload.gameResult.winner,
          reason: payload.gameResult.reason,
        });

        // Después de 2 segundos, navegar a GameOverScreen
        setTimeout(() => {
          onNextPhase();
        }, 2000);
      }
    };

    const onError = (payload: any) => {
      console.error("Error en eliminación:", payload);
    };

    socket.on("server:elimination_result", onEliminationResult);
    socket.on("server:game_result", onGameResult);
    socket.on("server:voting_continued", onVotingContinued);
    socket.on("server:game_over", onGameOver);
    socket.on("server:error", onError);

    // Al montar, solicitar información de la eliminación
    console.log(
      "💀 EliminationScreen: Solicitando información de la eliminación..."
    );
    socket.emit("player:request_elimination_info");

    return () => {
      socket.off("server:elimination_result", onEliminationResult);
      socket.off("server:game_result", onGameResult);
      socket.off("server:voting_continued", onVotingContinued);
      socket.off("server:game_over", onGameOver);
      socket.off("server:error", onError);
    };
  }, [socket]);

  // Countdown para continuar
  useEffect(() => {
    if (!isLoading && !gameResult && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);

      return () => clearTimeout(timer);
    } else if (countdown === 0 && !gameResult) {
      // Continuar automáticamente
      onNextPhase();
    }
  }, [isLoading, gameResult, countdown, onNextPhase]);

  const getRoleDisplay = (role: string) => {
    switch (role) {
      case "citizen":
        return {
          text: "Ciudadano",
          color: "text-blue-400",
          bgColor: "bg-blue-600",
          icon: "🛡️",
        };
      case "undercover":
        return {
          text: "Undercover",
          color: "text-red-400",
          bgColor: "bg-red-600",
          icon: "🕵️",
        };
      case "mrWhite":
        return {
          text: "Mr. White",
          color: "text-yellow-400",
          bgColor: "bg-yellow-600",
          icon: "❓",
        };
      default:
        return {
          text: "Desconocido",
          color: "text-gray-400",
          bgColor: "bg-gray-600",
          icon: "❓",
        };
    }
  };

  const getWinnerText = (winner: string) => {
    switch (winner) {
      case "citizens":
        return "🏆 ¡Los Ciudadanos han ganado!";
      case "undercover":
        return "🕵️ ¡Los Undercover han ganado!";
      case "mrWhite":
        return "❓ ¡Mr. White ha ganado!";
      default:
        return "🏆 ¡Juego terminado!";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl">Procesando eliminación...</p>
        </div>
      </div>
    );
  }

  if (gameResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl text-center max-w-4xl">
          <h1 className="text-4xl font-bold text-white mb-6">
            {getWinnerText(gameResult.winner || "")}
          </h1>

          <p className="text-gray-300 text-lg mb-8">{gameResult.reason}</p>

          {/* Resumen final de roles */}
          <div className="bg-white/5 rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">
              Roles Finales
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {remainingPlayers.map((player) => {
                const roleInfo = getRoleDisplay(player.role);
                return (
                  <div
                    key={player.id}
                    className="bg-white/10 rounded-lg p-4 text-center"
                  >
                    <div className="text-2xl mb-2">{roleInfo.icon}</div>
                    <div className="text-white font-semibold mb-1">
                      {player.name}
                    </div>
                    <div className={`text-sm ${roleInfo.color}`}>
                      {roleInfo.text}
                    </div>
                    {player.word && (
                      <div className="text-xs text-gray-400 mt-1">
                        Palabra: {player.word}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Botón para nueva partida */}
          <button
            onClick={onGameOver}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 text-lg"
          >
            🎮 Nueva Partida
          </button>
        </div>
      </div>
    );
  }

  if (!eliminatedPlayer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8 flex items-center justify-center">
        <div className="text-center text-white">
          <p className="text-xl">
            No hay información de eliminación disponible
          </p>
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
            💀 Resultado de la Votación
          </h1>
          <p className="text-gray-300">Un jugador ha sido eliminado</p>
        </div>

        {/* Jugador eliminado */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-6">
            Jugador Eliminado
          </h2>

          <div className="bg-red-600/20 border border-red-400 rounded-lg p-6 mb-6">
            <div className="text-6xl mb-4">💀</div>
            <div className="text-3xl font-bold text-white mb-4">
              {eliminatedPlayer.name}
            </div>

            {/* Rol del jugador - OCULTO para mantener el misterio */}
            <div className="bg-gray-800/50 rounded-lg p-4 mb-4">
              <p className="text-gray-300 text-sm mb-2">
                Su rol permanece en secreto
              </p>
              <p className="text-gray-200">
                Solo se revelará al final del juego
              </p>
            </div>

            {/* Palabra del jugador - OCULTA para mantener el misterio */}
            <div className="bg-gray-800/50 rounded-lg p-4">
              <p className="text-gray-300 text-sm mb-2">
                Su palabra permanece en secreto
              </p>
              <p className="text-gray-200">
                Solo se revelará al final del juego
              </p>
            </div>
          </div>
        </div>

        {/* Estado del juego */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Estado del Juego
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Ciudadanos */}
            <div className="bg-blue-600/20 border border-blue-400 rounded-lg p-4 text-center">
              <div className="text-3xl mb-2">🛡️</div>
              <div className="text-2xl font-bold text-white mb-1">
                {roleCounts.citizens}
              </div>
              <div className="text-blue-300 text-sm">Ciudadanos</div>
            </div>

            {/* Undercover */}
            <div className="bg-red-600/20 border border-red-400 rounded-lg p-4 text-center">
              <div className="text-3xl mb-2">🕵️</div>
              <div className="text-2xl font-bold text-white mb-1">
                {roleCounts.undercovers}
              </div>
              <div className="text-red-300 text-sm">Undercover</div>
            </div>

            {/* Mr. White */}
            <div className="bg-yellow-600/20 border border-yellow-400 rounded-lg p-4 text-center">
              <div className="text-3xl mb-2">❓</div>
              <div className="text-2xl font-bold text-white mb-1">
                {roleCounts.mrWhite}
              </div>
              <div className="text-yellow-300 text-sm">Mr. White</div>
            </div>
          </div>

          {/* Análisis de la situación */}
          <div className="mt-6 text-center">
            {roleCounts.undercovers === 0 ? (
              <div className="bg-green-600/20 border border-green-400 rounded-lg p-4">
                <p className="text-green-300 font-semibold text-lg">
                  🎯 ¡Los ciudadanos han eliminado a todos los undercover!
                </p>
                <p className="text-green-200">
                  El juego continuará para determinar si Mr. White puede ganar
                </p>
              </div>
            ) : roleCounts.undercovers >= roleCounts.citizens ? (
              <div className="bg-red-600/20 border border-red-400 rounded-lg p-4">
                <p className="text-red-300 font-semibold text-lg">
                  ⚠️ ¡Los undercover están ganando terreno!
                </p>
                <p className="text-red-200">
                  Los ciudadanos deben ser más cuidadosos
                </p>
              </div>
            ) : (
              <div className="bg-blue-600/20 border border-blue-400 rounded-lg p-4">
                <p className="text-blue-300 font-semibold text-lg">
                  🛡️ Los ciudadanos mantienen la ventaja
                </p>
                <p className="text-blue-200">
                  Pero deben identificar a los undercover rápidamente
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Countdown para continuar */}
        <div className="text-center">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-xl">
            <h3 className="text-xl font-bold text-white mb-4">
              Continuando en...
            </h3>
            <div className="text-4xl font-bold text-blue-400 mb-4">
              {countdown}
            </div>
            <p className="text-gray-300">
              {countdown === 1 ? "Segundo" : "Segundos"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EliminationScreen;
