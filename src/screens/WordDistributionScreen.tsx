import React, { useEffect, useMemo, useState } from "react";
import { getSocket } from "../services/socket";

interface WordDistributionScreenProps {
  onNextPhase: () => void;
}

const WordDistributionScreen: React.FC<WordDistributionScreenProps> = ({
  onNextPhase,
}) => {
  const socket = useMemo(() => getSocket(), []);
  const [isLoading, setIsLoading] = useState(true);
  const [isHost, setIsHost] = useState(false);
  const [role, setRole] = useState<"citizen" | "undercover" | "mrWhite" | null>(
    null
  );
  const [word, setWord] = useState<string | null>(null);
  const [ackSent, setAckSent] = useState(false);

  useEffect(() => {
    const onYouAre = (payload: any) => {
      setIsHost(!!payload?.isHost);
    };

    const onWordAssigned = (payload: any) => {
      if (payload?.role) {
        setRole(payload.role);
        setWord(payload.word ?? null);
        setIsLoading(false);
      }
    };

    const onRoundStarted = () => {
      onNextPhase();
    };

    const onGameStarted = () => {
      // Cada cliente pide su palabra al iniciar
      socket.emit("player:request_word");
    };

    const onError = (payload: any) => {
      console.error("Error en distribución:", payload);
    };

    socket.on("server:you_are", onYouAre);
    socket.on("server:word_assigned", onWordAssigned);
    socket.on("server:round_started", onRoundStarted);
    socket.on("server:game_started", onGameStarted);
    socket.on("server:error", onError);

    // Al montar, por si llegamos tarde, pedimos la palabra
    socket.emit("player:request_word");

    return () => {
      socket.off("server:you_are", onYouAre);
      socket.off("server:word_assigned", onWordAssigned);
      socket.off("server:round_started", onRoundStarted);
      socket.off("server:game_started", onGameStarted);
      socket.off("server:error", onError);
    };
  }, [socket, onNextPhase]);

  const handleAcknowledge = () => {
    if (ackSent) return;
    setAckSent(true);
    socket.emit("player:ack_word_seen");
  };

  const getRoleInfo = () => {
    switch (role) {
      case "citizen":
        return {
          title: "Ciudadano",
          color: "text-blue-400",
          bg: "bg-blue-600/20",
        };
      case "undercover":
        return {
          title: "Undercover",
          color: "text-red-400",
          bg: "bg-red-600/20",
        };
      case "mrWhite":
        return {
          title: "Mr. White",
          color: "text-yellow-400",
          bg: "bg-yellow-600/20",
        };
      default:
        return {
          title: "Desconocido",
          color: "text-gray-400",
          bg: "bg-gray-600/20",
        };
    }
  };

  if (isLoading || role === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl">Cargando información del juego...</p>
        </div>
      </div>
    );
  }

  const info = getRoleInfo();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Tu rol</h1>
          <div
            className={`inline-block px-4 py-2 rounded-full ${info.bg} text-white font-semibold mb-4`}
          >
            {info.title}
          </div>
          {role !== "mrWhite" && (
            <p className="text-gray-300 text-lg">Tu palabra es:</p>
          )}
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-xl mb-8 text-center">
          {role === "mrWhite" ? (
            <div className="text-yellow-200">
              <p className="text-2xl font-bold mb-2">¡Eres Mr. White!</p>
              <p>No tienes palabra. Improvisa y confunde a los demás.</p>
            </div>
          ) : (
            <p className="text-6xl font-bold text-white mb-2">{word}</p>
          )}
        </div>

        <div className="text-center">
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200"
            onClick={handleAcknowledge}
            disabled={ackSent}
          >
            {ackSent ? "Esperando a los demás..." : "He visto mi palabra"}
          </button>
          {isHost && (
            <p className="text-gray-300 text-sm mt-3">
              El host avanzará automáticamente cuando todos confirmen.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default WordDistributionScreen;
