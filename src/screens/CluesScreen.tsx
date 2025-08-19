import React, { useEffect, useMemo, useState } from "react";
import { getSocket } from "../services/socket";

interface PlayerOrder {
  playerId: string;
  playerName: string;
  order: number;
  role: string;
}

interface CluesScreenProps {
  onNextPhase: () => void;
}

const CluesScreen: React.FC<CluesScreenProps> = ({ onNextPhase }) => {
  const socket = useMemo(() => getSocket(), []);
  const [playerOrder, setPlayerOrder] = useState<PlayerOrder[]>([]);
  const [currentTurn, setCurrentTurn] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const currentPlayer = playerOrder.find((p) => p.order === currentTurn);
  const isLastTurn = currentTurn === playerOrder.length;
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);

  useEffect(() => {
    console.log("🚀 CluesScreen: Componente montado, configurando listeners");

    const onYouAre = (payload: any) => {
      console.log("🔑 CluesScreen: Identidad recibida:", payload);
      setMyPlayerId(payload?.playerId || null);
      setIsHost(!!payload?.isHost);
    };

    const onRoundStarted = (payload: any) => {
      console.log("🎯 CluesScreen: Ronda iniciada recibida:", payload);
      if (payload.playerOrder) {
        console.log(
          "🎯 CluesScreen: playerOrder encontrado, actualizando estado"
        );
        setPlayerOrder(payload.playerOrder);
        setCurrentTurn(1);
        setIsLoading(false);
      } else {
        console.log("❌ CluesScreen: playerOrder NO encontrado en payload");
      }
    };

    const onTurnChanged = (payload: any) => {
      console.log("🔄 CluesScreen: Turno cambiado:", payload);
      if (payload.newTurn) {
        setCurrentTurn(payload.newTurn);
      }
    };

    const onPhaseChanged = (payload: any) => {
      console.log("📡 CluesScreen: Fase cambiada:", payload);
      if (payload.newPhase === "voting") {
        onNextPhase();
      }
    };

    const onError = (payload: any) => {
      console.error("Error en pistas:", payload);
    };

    socket.on("server:you_are", onYouAre);
    socket.on("server:round_started", onRoundStarted);
    socket.on("server:turn_changed", onTurnChanged);
    socket.on("server:phase_changed", onPhaseChanged);
    socket.on("server:error", onError);

    // Al montar, solicitar información de la ronda actual
    console.log("🚀 CluesScreen: Solicitando información de la ronda...");
    socket.emit("player:request_round_info");

    return () => {
      socket.off("server:you_are", onYouAre);
      socket.off("server:round_started", onRoundStarted);
      socket.off("server:turn_changed", onTurnChanged);
      socket.off("server:phase_changed", onPhaseChanged);
      socket.off("server:error", onError);
    };
  }, [socket]);

  const handleNextTurn = () => {
    // Emitir evento al servidor para cambiar turno
    socket.emit("player:next_turn");
  };

  // Verificar si el jugador actual puede pasar al siguiente turno
  const canAdvanceTurn = currentPlayer && myPlayerId === currentPlayer.playerId;

  if (isLoading || playerOrder.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl">Preparando orden de pistas...</p>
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
            Ronda de Pistas
          </h1>
          <p className="text-gray-300">
            Turno {currentTurn} de {playerOrder.length}
          </p>
        </div>

        {/* Orden de jugadores */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Orden de las Pistas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {playerOrder.map((player) => {
              const isMe = myPlayerId === player.playerId;
              const isCurrentTurn = player.order === currentTurn;
              const isCompleted = player.order < currentTurn;

              return (
                <div
                  key={player.playerId}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                    isCurrentTurn
                      ? "border-blue-400 bg-blue-600/20"
                      : isCompleted
                      ? "border-green-400 bg-green-600/20"
                      : "border-gray-600 bg-gray-600/20"
                  } ${
                    isMe
                      ? "ring-2 ring-yellow-400 ring-offset-2 ring-offset-slate-900"
                      : ""
                  }`}
                >
                  <div className="text-center">
                    <div
                      className={`w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center text-lg font-bold ${
                        isCurrentTurn
                          ? "bg-blue-600 text-white"
                          : isCompleted
                          ? "bg-green-600 text-white"
                          : "bg-gray-600 text-gray-300"
                      }`}
                    >
                      {player.order}
                    </div>
                    <div className="text-sm font-semibold text-white mb-1">
                      {player.playerName}
                      {isMe && " (TÚ)"}
                    </div>
                    <div className="text-xs text-gray-400">
                      {isCurrentTurn
                        ? "En turno"
                        : isCompleted
                        ? "Completado"
                        : "Pendiente"}
                    </div>
                    {isMe && (
                      <div className="text-xs text-yellow-300 font-semibold mt-1">
                        TÚ
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Turno actual */}
        {currentPlayer && (
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8 text-center">
            <h3 className="text-2xl font-bold text-white mb-4">
              Turno de {currentPlayer.playerName}
            </h3>

            {/* Mostrar información específica para cada jugador */}
            {myPlayerId === currentPlayer.playerId ? (
              // Es mi turno
              <div className="mb-6">
                <p className="text-green-300 text-lg font-semibold mb-4">
                  🎯 ¡Es tu turno! Da tu pista
                </p>
                <p className="text-gray-300 mb-6">
                  Piensa en una pista sutil que ayude a los ciudadanos pero no
                  delate tu rol
                </p>
                <button
                  className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 text-lg"
                  onClick={handleNextTurn}
                >
                  {isLastTurn ? "🚀 Comenzar Votación" : "→ Siguiente Turno"}
                </button>
              </div>
            ) : (
              // No es mi turno
              <div className="mb-6">
                <p className="text-gray-300 mb-6">
                  Pasa el dispositivo a{" "}
                  <span className="text-blue-300 font-semibold">
                    {currentPlayer.playerName}
                  </span>{" "}
                  para que dé su pista
                </p>

                {canAdvanceTurn ? (
                  <div className="text-yellow-300">
                    <p className="mb-2">
                      Como host, puedes pasar al siguiente turno cuando{" "}
                      {currentPlayer.playerName} termine
                    </p>
                    <button
                      className="bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-200"
                      onClick={handleNextTurn}
                    >
                      → Siguiente Turno (Host)
                    </button>
                  </div>
                ) : (
                  <div className="text-gray-400">
                    {isLastTurn ? (
                      <p>
                        Esperando a que {currentPlayer.playerName} complete su
                        turno...
                      </p>
                    ) : (
                      <p>
                        Esperando a que {currentPlayer.playerName} complete su
                        turno...
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Información adicional */}
            <div className="text-sm text-gray-400 border-t border-white/20 pt-4 mt-4">
              <p>
                Turno {currentTurn} de {playerOrder.length}
              </p>
              {isLastTurn && (
                <p className="text-blue-300 mt-1">
                  ¡Último turno! Después comenzará la votación
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CluesScreen;
