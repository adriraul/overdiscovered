import React, { useEffect, useMemo, useState } from "react";
import { getSocket } from "../services/socket";

interface Player {
  id: string;
  name: string;
  role: string;
  isAlive: boolean;
  word?: string;
  isHost: boolean;
}

interface GameResult {
  winner: string;
  reason: string;
  finalPlayers: Player[];
  selectedWordPair: {
    citizen: string;
    undercover: string;
  };
  gameDuration: number;
  roundsPlayed: number;
}

interface GameOverScreenProps {
  onNewGame: () => void;
  onBackToLobby: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({
  onNewGame,
  onBackToLobby,
}) => {
  const socket = useMemo(() => getSocket(), []);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);

  useEffect(() => {
    console.log(
      "🏆 GameOverScreen: Componente montado, configurando listeners"
    );

    const onYouAre = (payload: any) => {
      console.log("🔑 GameOverScreen: Identidad recibida:", payload);
      setMyPlayerId(payload?.playerId || null);
      setIsHost(!!payload?.isHost);
    };

    const onGameOver = (payload: any) => {
      console.log("🏆 GameOverScreen: Resultado del juego recibido:", payload);
      if (payload.gameResult) {
        setGameResult(payload.gameResult);
        setIsLoading(false);
      }
    };

    const onError = (payload: any) => {
      console.error("Error en fin de juego:", payload);
    };

    socket.on("server:you_are", onYouAre);
    socket.on("server:game_over", onGameOver);
    socket.on("server:error", onError);

    // Al montar, solicitar información del fin de juego
    console.log(
      "🏆 GameOverScreen: Solicitando información del fin de juego..."
    );
    socket.emit("player:request_game_over_info");

    return () => {
      socket.off("server:you_are", onYouAre);
      socket.off("server:game_over", onGameOver);
      socket.off("server:error", onError);
    };
  }, [socket]);

  const getWinnerDisplay = (winner: string) => {
    switch (winner) {
      case "citizens":
        return {
          title: "🏆 ¡Los Ciudadanos han Ganado!",
          subtitle: "Han identificado y eliminado a todos los infiltrados",
          color: "text-blue-400",
          bgColor: "bg-blue-600/20",
          borderColor: "border-blue-400",
        };
      case "undercover":
        return {
          title: "🕵️ ¡Los Undercover han Ganado!",
          subtitle: "Han logrado pasar desapercibidos hasta el final",
          color: "text-red-400",
          bgColor: "bg-red-600/20",
          borderColor: "border-red-400",
        };
      case "mrWhite":
        return {
          title: "❓ ¡Mr. White ha Ganado!",
          subtitle: "Ha confundido a todos sin saber la palabra",
          color: "text-yellow-400",
          bgColor: "bg-yellow-600/20",
          borderColor: "border-yellow-400",
        };
      default:
        return {
          title: "🏆 Juego Terminado",
          subtitle: "El resultado ha sido determinado",
          color: "text-gray-400",
          bgColor: "bg-gray-600/20",
          borderColor: "border-gray-400",
        };
    }
  };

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

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl">Cargando resultado del juego...</p>
        </div>
      </div>
    );
  }

  if (!gameResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8 flex items-center justify-center">
        <div className="text-center text-white">
          <p className="text-xl">No hay información del juego disponible</p>
        </div>
      </div>
    );
  }

  const winnerDisplay = getWinnerDisplay(gameResult.winner);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header con resultado */}
        <div className="text-center mb-8">
          <div
            className={`${winnerDisplay.bgColor} border-2 ${winnerDisplay.borderColor} rounded-xl p-8 mb-6`}
          >
            <h1 className={`text-5xl font-bold ${winnerDisplay.color} mb-4`}>
              {winnerDisplay.title}
            </h1>
            <p className="text-gray-300 text-xl">{winnerDisplay.subtitle}</p>
            <p className="text-gray-400 mt-2">{gameResult.reason}</p>
          </div>
        </div>

        {/* Estadísticas del juego */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            📊 Estadísticas del Juego
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/5 rounded-lg p-4 text-center">
              <div className="text-3xl mb-2">⏱️</div>
              <div className="text-2xl font-bold text-white mb-1">
                {formatDuration(gameResult.gameDuration)}
              </div>
              <div className="text-gray-300 text-sm">Duración</div>
            </div>

            <div className="bg-white/5 rounded-lg p-4 text-center">
              <div className="text-3xl mb-2">🔄</div>
              <div className="text-2xl font-bold text-white mb-1">
                {gameResult.roundsPlayed}
              </div>
              <div className="text-gray-300 text-sm">Rondas</div>
            </div>

            <div className="bg-white/5 rounded-lg p-4 text-center">
              <div className="text-3xl mb-2">👥</div>
              <div className="text-2xl font-bold text-white mb-1">
                {gameResult.finalPlayers.length}
              </div>
              <div className="text-gray-300 text-sm">Jugadores</div>
            </div>
          </div>
        </div>

        {/* Palabras utilizadas */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            🎯 Palabras del Juego
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-600/20 border border-blue-400 rounded-lg p-6 text-center">
              <div className="text-4xl mb-3">🛡️</div>
              <h3 className="text-xl font-bold text-white mb-2">
                Palabra de Ciudadanos
              </h3>
              <div className="text-3xl font-bold text-blue-300">
                "{gameResult.selectedWordPair.citizen}"
              </div>
            </div>

            <div className="bg-red-600/20 border border-red-400 rounded-lg p-6 text-center">
              <div className="text-4xl mb-3">🕵️</div>
              <h3 className="text-xl font-bold text-white mb-2">
                Palabra de Undercover
              </h3>
              <div className="text-3xl font-bold text-red-300">
                "{gameResult.selectedWordPair.undercover}"
              </div>
            </div>
          </div>
        </div>

        {/* Roles finales de todos los jugadores */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            👥 Roles Finales de Todos los Jugadores
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {gameResult.finalPlayers.map((player) => {
              const roleInfo = getRoleDisplay(player.role);
              const isMe = myPlayerId === player.id;

              return (
                <div
                  key={player.id}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                    isMe
                      ? "ring-2 ring-yellow-400 ring-offset-2 ring-offset-slate-900"
                      : ""
                  } ${
                    player.role === "citizen"
                      ? "border-blue-400 bg-blue-600/20"
                      : player.role === "undercover"
                      ? "border-red-400 bg-red-600/20"
                      : "border-yellow-400 bg-yellow-600/20"
                  }`}
                >
                  <div className="text-center">
                    <div className="text-3xl mb-2">{roleInfo.icon}</div>
                    <div className="text-sm font-semibold text-white mb-1">
                      {player.name}
                      {isMe && " (TÚ)"}
                      {player.isHost && " 👑"}
                    </div>

                    <div className={`text-xs ${roleInfo.color} mb-2`}>
                      {roleInfo.text}
                    </div>

                    {player.word && (
                      <div className="text-xs text-gray-400">
                        Palabra: {player.word}
                      </div>
                    )}

                    {player.role === "mrWhite" && (
                      <div className="text-xs text-yellow-300">Sin palabra</div>
                    )}

                    <div
                      className={`text-xs mt-2 px-2 py-1 rounded-full ${
                        player.isAlive
                          ? "bg-green-600 text-white"
                          : "bg-red-600 text-white"
                      }`}
                    >
                      {player.isAlive ? "Vivo" : "Eliminado"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Análisis del resultado */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            🧠 Análisis del Resultado
          </h2>

          <div className="text-gray-300 space-y-4">
            {gameResult.winner === "citizens" && (
              <>
                <p className="text-lg">
                  <span className="text-blue-400 font-semibold">
                    Los ciudadanos
                  </span>{" "}
                  han demostrado excelente trabajo en equipo y observación. Han
                  logrado identificar las pistas sutiles y distinguir entre
                  aliados y enemigos.
                </p>
                <p>
                  <span className="text-red-400 font-semibold">
                    Los undercover
                  </span>{" "}
                  intentaron confundir sin ser demasiado obvios, pero las pistas
                  de los ciudadanos fueron lo suficientemente claras para
                  mantener la unidad.
                </p>
              </>
            )}

            {gameResult.winner === "undercover" && (
              <>
                <p className="text-lg">
                  <span className="text-red-400 font-semibold">
                    Los undercover
                  </span>{" "}
                  han logrado el engaño perfecto. Han dado pistas que parecían
                  legítimas pero que confundieron a los ciudadanos sobre sus
                  verdaderas identidades.
                </p>
                <p>
                  <span className="text-blue-400 font-semibold">
                    Los ciudadanos
                  </span>{" "}
                  se dejaron engañar por pistas que parecían genuinas,
                  demostrando lo difícil que es distinguir entre aliados y
                  enemigos en este juego de deducción.
                </p>
              </>
            )}

            {gameResult.winner === "mrWhite" && (
              <>
                <p className="text-lg">
                  <span className="text-yellow-400 font-semibold">
                    Mr. White
                  </span>{" "}
                  ha logrado la victoria más difícil: ganar sin saber la palabra
                  del juego. Su capacidad para improvisar y confundir ha sido
                  excepcional.
                </p>
                <p>
                  Tanto{" "}
                  <span className="text-blue-400 font-semibold">
                    ciudadanos
                  </span>{" "}
                  como
                  <span className="text-red-400 font-semibold">
                    {" "}
                    undercover
                  </span>{" "}
                  fueron confundidos por las pistas improvisadas de Mr. White,
                  demostrando que a veces la confusión total puede ser una
                  estrategia ganadora.
                </p>
              </>
            )}
          </div>
        </div>

        {/* Acciones */}
        <div className="text-center space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={onNewGame}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 text-lg"
            >
              🎮 Nueva Partida
            </button>

            <button
              onClick={onBackToLobby}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 text-lg"
            >
              🏠 Volver al Lobby
            </button>
          </div>

          {isHost && (
            <p className="text-yellow-300 text-sm">
              Como host, puedes crear una nueva sala o modificar la
              configuración
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default GameOverScreen;
