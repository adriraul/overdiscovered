import React, { useEffect, useMemo, useState } from "react";
import { getSocket } from "../services/socket";

interface RoomWaitingScreenProps {
  roomCode: string;
  onBack: () => void;
  onGameStarted: () => void; // Añadir prop para navegar cuando inicie el juego
}

interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isConnected: boolean;
}

const RoomWaitingScreen: React.FC<RoomWaitingScreenProps> = ({
  roomCode,
  onBack,
  onGameStarted,
}) => {
  const socket = useMemo(() => getSocket(), []);
  const [players, setPlayers] = useState<Player[]>([]);
  const [isStarting, setIsStarting] = useState(false);
  const [iAmHost, setIAmHost] = useState(false);

  useEffect(() => {
    console.log("🚀 RoomWaitingScreen: Componente montado, configurando listeners");
    
    // Solicitar la lista actual de jugadores al entrar
    socket.emit("player:request_players", { roomCode });

    const onPlayerJoined = (payload: any) => {
      console.log("Jugador se unió:", payload);
      if (
        payload.room &&
        payload.room.gameState &&
        payload.room.gameState.players
      ) {
        setPlayers(payload.room.gameState.players);
      }
    };

    const onPlayerLeft = (payload: any) => {
      console.log("Jugador se fue:", payload);
      if (
        payload.room &&
        payload.room.gameState &&
        payload.room.gameState.players
      ) {
        setPlayers(payload.room.gameState.players);
      }
    };

    const onPlayersList = (payload: any) => {
      console.log("Lista de jugadores recibida:", payload);
      if (payload.players) {
        setPlayers(payload.players);
      }
    };

    const onYouAre = (payload: any) => {
      console.log("🔑 RoomWaitingScreen: Identidad recibida:", payload);
      console.log("🔑 RoomWaitingScreen: isHost será:", !!payload?.isHost);
      setIAmHost(!!payload?.isHost);
    };

    const handleGameStarted = (payload: any) => {
      console.log("¡Juego iniciado!", payload);
      setIsStarting(false);
      onGameStarted(); // Navegar a la siguiente pantalla
    };

    const onError = (payload: any) => {
      console.error("Error en sala:", payload);
      setIsStarting(false);
    };

    socket.on("server:player_joined", onPlayerJoined);
    socket.on("server:player_left", onPlayerLeft);
    socket.on("server:players_list", onPlayersList);
    socket.on("server:you_are", onYouAre);
    socket.on("server:game_started", handleGameStarted);
    socket.on("server:error", onError);

    return () => {
      socket.off("server:player_joined", onPlayerJoined);
      socket.off("server:player_left", onPlayerLeft);
      socket.off("server:players_list", onPlayersList);
      socket.off("server:you_are", onYouAre);
      socket.off("server:game_started", handleGameStarted);
      socket.off("server:error", onError);
    };
  }, [socket, roomCode, onGameStarted]);

  const handleStartGame = () => {
    setIsStarting(true);
    socket.emit("host:start_game");
  };

  const canStartGame = iAmHost && players.length >= 4;

  // Debug logs
  console.log("RoomWaitingScreen - Debug:", {
    iAmHost,
    playersLength: players.length,
    canStartGame,
    players: players.map(p => ({ name: p.name, isHost: p.isHost }))
  });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 text-white">
      <div className="card max-w-2xl w-full">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-4">Sala de Espera</h2>
          <div className="bg-white/10 p-4 rounded-lg">
            <p className="text-lg mb-2">Código de la sala:</p>
            <p className="text-4xl font-mono text-green-400 font-bold">
              {roomCode}
            </p>
            <p className="text-sm text-gray-300 mt-2">
              Comparte este código con otros jugadores
            </p>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">
            Jugadores ({players.length})
          </h3>
          <div className="space-y-2">
            {players.length === 0 ? (
              <p className="text-gray-400 text-center py-4">
                Cargando jugadores...
              </p>
            ) : (
              players.map((player) => (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    player.isHost
                      ? "bg-blue-500/20 border border-blue-400"
                      : "bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-3 h-3 rounded-full ${
                        player.isConnected ? "bg-green-400" : "bg-red-400"
                      }`}
                    ></span>
                    <span
                      className={
                        player.isHost ? "font-semibold text-blue-300" : ""
                      }
                    >
                      {player.name} {player.isHost && "(Host)"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <button
            className="btn-primary"
            onClick={handleStartGame}
            disabled={!canStartGame || isStarting}
          >
            {isStarting ? "Iniciando..." : "Iniciar Juego"}
          </button>
          <button className="btn-secondary" onClick={onBack}>
            Volver al Lobby
          </button>

          {!iAmHost && (
            <p className="text-center text-gray-300 mt-2 text-sm">
              Solo el host puede iniciar la partida
            </p>
          )}
        </div>

        {!canStartGame && players.length > 0 && (
          <p className="text-center text-yellow-300 mt-4">
            {!iAmHost 
              ? "Solo el host puede iniciar la partida"
              : `Se necesitan al menos 4 jugadores para iniciar (actualmente: ${players.length})`
            }
          </p>
        )}
      </div>
    </div>
  );
};

export default RoomWaitingScreen;
