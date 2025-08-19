import React, { useEffect, useMemo, useState } from "react";
import { getSocket } from "../services/socket";

interface LobbyScreenProps {
  onBack: () => void;
  onRoomCreated: (roomCode: string) => void;
  onJoinSuccess: (roomCode: string) => void;
}

const LobbyScreen: React.FC<LobbyScreenProps> = ({
  onBack,
  onRoomCreated: onRoomCreatedProp,
  onJoinSuccess,
}) => {
  const socket = useMemo(() => getSocket(), []);
  const [isConnected, setIsConnected] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [joinRoomCode, setJoinRoomCode] = useState("");
  const [joinPlayerName, setJoinPlayerName] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState("");

  // Generar nombre automático
  const generatePlayerName = () => {
    const names = ["Alice", "Bob", "Charlie", "Diana", "Eve", "Frank", "Grace", "Henry", "Ivy", "Jack"];
    const randomName = names[Math.floor(Math.random() * names.length)];
    const number = Math.floor(Math.random() * 100);
    return `${randomName}${number}`;
  };

  useEffect(() => {
    // Verificar conexión del socket
    const checkConnection = () => {
      const connected = socket.connected;
      setIsConnected(connected);
      console.log("Socket conectado:", connected);
    };

    checkConnection();

    socket.on("connect", () => {
      console.log("Socket conectado!");
      setIsConnected(true);
    });

    socket.on("disconnect", () => {
      console.log("Socket desconectado!");
      setIsConnected(false);
    });

    const onRoomCreatedEvent = (payload: any) => {
      console.log("Sala creada:", payload);
      console.log("Llamando a onRoomCreatedProp con:", payload?.room?.code);
      setIsCreating(false);
      if (payload?.room?.code) {
        console.log("Ejecutando onRoomCreatedProp...");
        onRoomCreatedProp(payload.room.code);
      } else {
        console.error("Payload no tiene room.code:", payload);
      }
    };

    const onPlayerJoined = (payload: any) => {
      console.log("server:player_joined recibido, room:", payload.room.code);
      setIsJoining(false);
      setJoinRoomCode("");
      setJoinPlayerName("");
      if (payload.room && payload.room.code) {
        onJoinSuccess(payload.room.code);
      }
    };

    const onError = (payload: any) => {
      console.error("Error del servidor:", payload);
      const msg = payload?.message || "Error desconocido";
      if (payload?.code === "INTERNAL_ERROR") {
        setCreateError(msg);
        setIsCreating(false);
      } else {
        setJoinError(msg);
        setIsJoining(false);
      }
    };

    socket.on("server:room_created", onRoomCreatedEvent);
    socket.on("server:player_joined", onPlayerJoined);
    socket.on("server:error", onError);

    return () => {
      socket.off("connect", checkConnection);
      socket.off("disconnect", checkConnection);
      socket.off("server:room_created", onRoomCreatedEvent);
      socket.off("server:player_joined", onPlayerJoined);
      socket.off("server:error", onError);
    };
  }, [socket, onRoomCreatedProp, onJoinSuccess]);

  const handleCreateRoom = () => {
    console.log("Intentando crear sala...");
    console.log("Socket conectado:", socket.connected);

    if (!socket.connected) {
      setCreateError("No hay conexión con el servidor");
      return;
    }

    setIsCreating(true);
    setCreateError(null);

    const roomData = {
      maxPlayers: 10,
      isPublic: true,
      name: "Sala",
    };

    console.log("Enviando datos:", roomData);
    socket.emit("host:create_room", roomData);
  };

  const handleJoinRoom = () => {
    if (!joinRoomCode.trim()) {
      setJoinError("Introduce el código de la sala");
      return;
    }

    const playerName = joinPlayerName.trim() || generatePlayerName();
    setIsJoining(true);
    setJoinError("");

    console.log("Intentando unirse a sala:", joinRoomCode, "como:", playerName);
    socket.emit("player:join_room", {
      roomCode: joinRoomCode.trim(),
      playerName: playerName,
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 text-white">
      <div className="card max-w-xl w-full">
        <h2 className="text-3xl font-bold mb-6">Lobby</h2>

        {/* Estado de conexión */}
        <div
          className={`mb-4 p-2 rounded text-center ${
            isConnected
              ? "bg-green-500/20 text-green-300"
              : "bg-red-500/20 text-red-300"
          }`}
        >
          {isConnected
            ? "🟢 Conectado al servidor"
            : "🔴 Desconectado del servidor"}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-4 rounded-lg bg-white/5">
            <h3 className="text-xl font-semibold mb-3">Crear sala</h3>
            <button
              className="btn-primary w-full"
              onClick={handleCreateRoom}
              disabled={isCreating || !isConnected}
            >
              {isCreating ? "Creando..." : "Crear sala pública"}
            </button>
            {createError && <p className="mt-3 text-red-300">{createError}</p>}
          </div>

          <div className="p-4 rounded-lg bg-white/5">
            <h3 className="text-xl font-semibold mb-3">Unirse a sala</h3>
            <input
              className="w-full mb-2 p-3 rounded bg-white/10 border border-white/10 focus:outline-none"
              placeholder="Código de sala (F7QKZG)"
              value={joinRoomCode}
              onChange={(e) => setJoinRoomCode(e.target.value)}
            />
            <input
              className="w-full mb-3 p-3 rounded bg-white/10 border border-white/10 focus:outline-none"
              placeholder="Tu nombre"
              value={joinPlayerName}
              onChange={(e) => setJoinPlayerName(e.target.value)}
            />
            <button className="btn-secondary w-full" onClick={handleJoinRoom} disabled={isJoining}>
              {isJoining ? "Uniéndose..." : "Unirse a Sala"}
            </button>
            {joinError && <p className="mt-3 text-red-300">{joinError}</p>}
          </div>
        </div>

        <button
          className="mt-6 text-gray-300 hover:text-white"
          onClick={onBack}
        >
          Volver
        </button>
      </div>
    </div>
  );
};

export default LobbyScreen;
