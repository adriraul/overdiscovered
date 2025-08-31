import React, { useEffect, useMemo, useState } from "react";
import { getSocket } from "../services/socket";

interface Player {
  id: string;
  name: string;
  role: string;
  isAlive: boolean;
  order?: number;
}

interface Vote {
  voterId: string;
  voterName: string;
  targetId: string;
  targetName: string;
}

interface VotingScreenProps {
  onNextPhase: () => void;
  onGameOver: () => void;
}

const VotingScreen: React.FC<VotingScreenProps> = ({
  onNextPhase,
  onGameOver,
}) => {
  const socket = useMemo(() => getSocket(), []);
  const [players, setPlayers] = useState<Player[]>([]);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [myVote, setMyVote] = useState<string | null>(null);
  const [votingComplete, setVotingComplete] = useState(false);
  const [eliminatedPlayer, setEliminatedPlayer] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(60); // 60 segundos para votar

  // Obtener jugadores vivos
  const alivePlayers = players.filter((p) => p.isAlive);

  // Contar votos por jugador
  const voteCounts = useMemo(() => {
    const counts: { [key: string]: number } = {};
    alivePlayers.forEach((player) => {
      counts[player.id] = votes.filter((v) => v.targetId === player.id).length;
    });
    return counts;
  }, [votes, alivePlayers]);

  // Encontrar jugador con más votos
  const playerWithMostVotes = useMemo(() => {
    const maxVotes = Math.max(...Object.values(voteCounts));
    const playersWithMaxVotes = alivePlayers.filter(
      (p) => voteCounts[p.id] === maxVotes
    );
    return playersWithMaxVotes.length === 1 ? playersWithMaxVotes[0] : null;
  }, [voteCounts, alivePlayers]);

  // Verificar si hay empate
  const hasTie = useMemo(() => {
    const maxVotes = Math.max(...Object.values(voteCounts));
    const playersWithMaxVotes = alivePlayers.filter(
      (p) => voteCounts[p.id] === maxVotes
    );
    return playersWithMaxVotes.length > 1 && maxVotes > 0;
  }, [voteCounts, alivePlayers]);

  useEffect(() => {
    console.log("🗳️ VotingScreen: Componente montado, configurando listeners");

    const onYouAre = (payload: any) => {
      console.log("🔑 VotingScreen: Identidad recibida:", payload);
      setMyPlayerId(payload?.playerId || null);
      setIsHost(!!payload?.isHost);
    };

    const onVotingStarted = (payload: any) => {
      console.log("🗳️ VotingScreen: Votación iniciada:", payload);
      if (payload.players) {
        setPlayers(payload.players);
        setVotes([]);
        setMyVote(null);
        setVotingComplete(false);
        setEliminatedPlayer(null);
        setIsLoading(false);
      }
    };

    const onVoteReceived = (payload: any) => {
      console.log("🗳️ VotingScreen: Voto recibido:", payload);
      setVotes((prev) => {
        // Remover voto anterior del mismo jugador si existe
        const filtered = prev.filter((v) => v.voterId !== payload.voterId);
        return [...filtered, payload];
      });
    };

    const onVotingComplete = (payload: any) => {
      console.log("🗳️ VotingScreen: Votación completada:", payload);
      setVotingComplete(true);
      setEliminatedPlayer(payload.eliminatedPlayer);

      // Esperar 3 segundos y pasar a la siguiente fase
      setTimeout(() => {
        onNextPhase();
      }, 3000);
    };

    const onVotingContinued = (payload: any) => {
      console.log("🔄 VotingScreen: Votación continuada:", payload);
      // Reiniciar el estado para la nueva votación
      setVotes([]);
      setMyVote(null);
      setVotingComplete(false);
      setEliminatedPlayer(null);
      setTimeLeft(60); // Reiniciar timer

      if (payload.alivePlayers) {
        setPlayers(payload.alivePlayers);
      }
    };

    const onTiebreakStarted = (payload: any) => {
      console.log("🤝 VotingScreen: Empate detectado:", payload);
      // Reiniciar el estado para la votación de desempate
      setVotes([]);
      setMyVote(null);
      setVotingComplete(false);
      setEliminatedPlayer(null);
      setTimeLeft(60); // Reiniciar timer

      // Filtrar solo los jugadores empatados
      if (payload.tiedPlayers) {
        setPlayers(payload.tiedPlayers);
      }
    };

    const handleGameOver = (payload: any) => {
      console.log("🏆 VotingScreen: Juego terminado:", payload);

      // Validar que payload existe y tiene la estructura correcta
      if (!payload) {
        console.warn(
          "🏆 VotingScreen: Payload undefined, navegando directamente a GameOver"
        );
        onGameOver();
        return;
      }

      // Si el juego termina, mostrar primero la eliminación antes de navegar
      if (payload.gameResult) {
        console.log(
          "🏆 VotingScreen: GameResult encontrado, mostrando eliminación"
        );

        // Buscar el último jugador eliminado en los votos
        const lastVote = votes[votes.length - 1];
        if (lastVote) {
          // Mostrar eliminación primero
          setEliminatedPlayer({
            id: lastVote.targetId,
            name: lastVote.targetName,
            role: "unknown", // No sabemos el rol hasta que se revele
            isAlive: false,
          });
          setVotingComplete(true);

          // Después de 3 segundos, pasar a GameOverScreen
          setTimeout(() => {
            console.log(
              "🏆 VotingScreen: Navegando a GameOverScreen después de mostrar eliminación"
            );
            onGameOver();
          }, 3000);
        } else {
          // Si no hay votos, pasar directamente a GameOverScreen
          console.log(
            "🏆 VotingScreen: No hay votos, navegando directamente a GameOverScreen"
          );
          onGameOver();
        }
      } else {
        // Pasar directamente a GameOverScreen si no hay gameResult
        console.log(
          "🏆 VotingScreen: No hay gameResult, navegando directamente a GameOverScreen"
        );
        onGameOver();
      }
    };

    const onError = (payload: any) => {
      console.error("Error en votación:", payload);
    };

    socket.on("server:you_are", onYouAre);
    socket.on("server:voting_started", onVotingStarted);
    socket.on("server:vote_received", onVoteReceived);
    socket.on("server:voting_complete", onVotingComplete);
    socket.on("server:voting_continued", onVotingContinued);
    socket.on("server:tiebreak_started", onTiebreakStarted);
    socket.on("server:game_over", handleGameOver);
    socket.on("server:error", onError);

    // Al montar, solicitar información de la votación
    console.log("🗳️ VotingScreen: Solicitando información de la votación...");
    socket.emit("player:request_voting_info");

    return () => {
      socket.off("server:you_are", onYouAre);
      socket.off("server:voting_started", onVotingStarted);
      socket.off("server:vote_received", onVoteReceived);
      socket.off("server:voting_complete", onVotingComplete);
      socket.off("server:voting_continued", onVotingContinued);
      socket.off("server:tiebreak_started", onTiebreakStarted);
      socket.off("server:game_over", handleGameOver);
      socket.off("server:error", onError);
    };
  }, [socket, onNextPhase]);

  // Timer para la votación
  useEffect(() => {
    if (!isLoading && !votingComplete && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Tiempo agotado, forzar fin de votación
            if (myPlayerId && !myVote) {
              // Voto automático por el primer jugador disponible
              const firstPlayer = alivePlayers[0];
              if (firstPlayer) {
                handleVote(firstPlayer.id);
              }
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isLoading, votingComplete, timeLeft, myPlayerId, myVote, alivePlayers]);

  const handleVote = (targetId: string) => {
    if (!myPlayerId || votingComplete) return;

    const targetPlayer = alivePlayers.find((p) => p.id === targetId);
    if (!targetPlayer) return;

    // Enviar voto al servidor
    socket.emit("player:vote", {
      targetId: targetId,
      targetName: targetPlayer.name,
    });

    setMyVote(targetId);
    console.log(`🗳️ Votando por: ${targetPlayer.name}`);
  };

  const handleForceComplete = () => {
    if (!isHost) return;
    socket.emit("host:force_voting_complete");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl">Preparando votación...</p>
        </div>
      </div>
    );
  }

  if (votingComplete && eliminatedPlayer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl text-center max-w-2xl">
          <h1 className="text-4xl font-bold text-white mb-6">
            Votación Completada
          </h1>

          <div className="mb-8">
            <h2 className="text-2xl text-red-400 mb-4">Jugador Eliminado</h2>
            <div className="bg-red-600/20 border border-red-400 rounded-lg p-6 mb-4">
              <div className="text-4xl mb-2">👤</div>
              <div className="text-2xl font-bold text-white mb-2">
                {eliminatedPlayer.name}
              </div>
              <div className="text-lg text-red-300">
                Rol:{" "}
                <span className="font-semibold">{eliminatedPlayer.role}</span>
              </div>
            </div>
          </div>

          <div className="text-gray-300">
            <p>Redirigiendo a la siguiente fase...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            🗳️ Fase de Votación
          </h1>
          <p className="text-gray-300">
            Vota por el jugador que crees que es el infiltrado
          </p>

          {/* Timer */}
          <div className="mt-4">
            <div
              className={`text-2xl font-bold ${
                timeLeft <= 10
                  ? "text-red-400"
                  : timeLeft <= 30
                  ? "text-yellow-400"
                  : "text-green-400"
              }`}
            >
              ⏱️ {Math.floor(timeLeft / 60)}:
              {(timeLeft % 60).toString().padStart(2, "0")}
            </div>
            {timeLeft <= 10 && (
              <p className="text-red-300 text-sm">¡Tiempo casi agotado!</p>
            )}
          </div>
        </div>

        {/* Lista de jugadores vivos */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Jugadores Disponibles para Votar
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {alivePlayers.map((player) => {
              const isMe = myPlayerId === player.id;
              const isMyVote = myVote === player.id;
              const voteCount = voteCounts[player.id] || 0;
              const isLeading = playerWithMostVotes?.id === player.id;

              return (
                <div
                  key={player.id}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 cursor-pointer ${
                    isMyVote
                      ? "border-green-400 bg-green-600/20"
                      : isLeading && voteCount > 0
                      ? "border-red-400 bg-red-600/20"
                      : "border-gray-600 bg-gray-600/20"
                  } ${
                    isMe
                      ? "ring-2 ring-yellow-400 ring-offset-2 ring-offset-slate-900"
                      : ""
                  }`}
                  onClick={() => !isMe && handleVote(player.id)}
                >
                  <div className="text-center">
                    <div className="text-2xl mb-2">{isMe ? "👤" : "👥"}</div>
                    <div className="text-sm font-semibold text-white mb-1">
                      {player.name}
                      {isMe && " (TÚ)"}
                    </div>

                    {/* Contador de votos */}
                    <div className="text-lg font-bold mb-2">
                      {voteCount > 0 ? (
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            isLeading
                              ? "bg-red-600 text-white"
                              : "bg-blue-600 text-white"
                          }`}
                        >
                          {voteCount} voto{voteCount !== 1 ? "s" : ""}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">0 votos</span>
                      )}
                    </div>

                    {/* Estado del voto */}
                    {isMyVote && (
                      <div className="text-green-400 text-xs font-semibold">
                        ✓ Tu voto
                      </div>
                    )}

                    {isMe && (
                      <div className="text-yellow-300 text-xs mt-1">
                        No puedes votarte
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Resumen de votos */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Resumen de Votos
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Votos recibidos */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Votos Emitidos
              </h3>
              <div className="space-y-2">
                {votes.length === 0 ? (
                  <p className="text-gray-400">Ningún voto emitido aún</p>
                ) : (
                  votes.map((vote, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-white/5 rounded-lg p-3"
                    >
                      <span className="text-gray-300">
                        <span className="font-semibold">{vote.voterName}</span>{" "}
                        votó por{" "}
                        <span className="font-semibold text-blue-300">
                          {vote.targetName}
                        </span>
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Estado actual */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Estado Actual
              </h3>
              <div className="space-y-3">
                <div className="bg-white/5 rounded-lg p-4">
                  <div className="text-gray-300 mb-2">
                    <span className="font-semibold">Votos totales:</span>{" "}
                    {votes.length} / {alivePlayers.length}
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${(votes.length / alivePlayers.length) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {hasTie && (
                  <div className="bg-yellow-600/20 border border-yellow-400 rounded-lg p-3">
                    <p className="text-yellow-300 font-semibold">
                      ⚠️ ¡Empate detectado!
                    </p>
                    <p className="text-yellow-200 text-sm">
                      Múltiples jugadores tienen la misma cantidad de votos
                    </p>
                  </div>
                )}

                {playerWithMostVotes && !hasTie && (
                  <div className="bg-red-600/20 border border-red-400 rounded-lg p-3">
                    <p className="text-red-300 font-semibold">
                      🎯 Líder en votos:
                    </p>
                    <p className="text-red-200">
                      {playerWithMostVotes.name} (
                      {voteCounts[playerWithMostVotes.id]} votos)
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Acciones */}
        <div className="text-center">
          {!myVote ? (
            <div className="text-yellow-300">
              <p className="text-lg mb-2">Selecciona un jugador para votar</p>
              <p className="text-sm">Tienes {timeLeft} segundos restantes</p>
            </div>
          ) : (
            <div className="text-green-300">
              <p className="text-lg mb-2">
                ✅ Has votado por{" "}
                {alivePlayers.find((p) => p.id === myVote)?.name}
              </p>
              <p className="text-sm">Esperando a que todos voten...</p>
            </div>
          )}

          {isHost && (
            <div className="mt-6">
              <button
                className="bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200"
                onClick={handleForceComplete}
              >
                🚀 Forzar Fin de Votación (Host)
              </button>
              <p className="text-yellow-300 text-sm mt-2">
                Como host, puedes forzar el fin de la votación si todos han
                votado
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VotingScreen;
