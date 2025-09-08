import React, { useState } from "react";
import GameLayout from "../components/GameLayout";
import Button from "../components/Button";
import Input from "../components/Input";
import Card from "../components/Card";

interface LobbyScreenProps {
  onBack: () => void;
  onRoomCreated: (code: string) => void;
  onJoinSuccess: (code: string) => void;
}

const LobbyScreen: React.FC<LobbyScreenProps> = ({
  onBack,
  onRoomCreated,
  onJoinSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<"create" | "join">("create");
  const [roomCode, setRoomCode] = useState("");

  const handleCreateRoom = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    onRoomCreated(code);
  };

  const handleJoinRoom = () => {
    if (roomCode.trim()) {
      onJoinSuccess(roomCode.trim());
    }
  };

  return (
    <GameLayout
      title="🏠 Lobby"
      subtitle="Crea o únete a una partida"
      showBackButton
      onBack={onBack}
      maxWidth="2xl"
    >
      {/* Pestañas */}
      <div className="flex bg-white rounded-lg p-1 mb-8 shadow-md">
        <button
          onClick={() => setActiveTab("create")}
          className={`flex-1 py-3 px-6 rounded-md font-semibold transition-all ${
            activeTab === "create"
              ? "bg-primary text-white shadow-md"
              : "text-gray-600 hover:text-primary"
          }`}
        >
          🚀 Crear Partida
        </button>
        <button
          onClick={() => setActiveTab("join")}
          className={`flex-1 py-3 px-6 rounded-md font-semibold transition-all ${
            activeTab === "join"
              ? "bg-primary text-white shadow-md"
              : "text-gray-600 hover:text-primary"
          }`}
        >
          🔗 Unirse a Partida
        </button>
      </div>

      {/* Tab de Crear Partida */}
      {activeTab === "create" && (
        <div className="space-y-6">
          <Card variant="elevated" className="p-8 text-center">
            <div className="text-6xl mb-6">🚀</div>
            <h3 className="text-2xl font-bold mb-4">Crear Nueva Partida</h3>
            <p className="text-gray-600 mb-6">
              Crea una partida y comparte el código con otros jugadores
            </p>

            <Button
              variant="primary"
              size="large"
              fullWidth
              onClick={handleCreateRoom}
              className="text-xl py-4"
            >
              🚀 Crear Partida
            </Button>
          </Card>
        </div>
      )}

      {/* Tab de Unirse a Partida */}
      {activeTab === "join" && (
        <div className="space-y-6">
          <Card variant="elevated" className="p-8 text-center">
            <div className="text-6xl mb-6">🔗</div>
            <h3 className="text-2xl font-bold mb-4">
              Unirse a una Partida Existente
            </h3>
            <p className="text-gray-600 mb-6">
              Introduce el código de la sala que te haya compartido el anfitrión
            </p>

            <Input
              placeholder="Ej: ABC123"
              value={roomCode}
              onChange={setRoomCode}
              maxLength={6}
              className="mb-6 text-center text-2xl font-mono tracking-widest"
            />

            <Button
              variant="secondary"
              size="large"
              fullWidth
              onClick={handleJoinRoom}
              disabled={!roomCode.trim()}
              className="text-xl py-4"
            >
              🔗 Unirse a la Partida
            </Button>
          </Card>
        </div>
      )}
    </GameLayout>
  );
};

export default LobbyScreen;
