import React, { useState } from "react";
import GameLayout from "../components/GameLayout";
import Button from "../components/Button";
import Card from "../components/Card";

interface VotingScreenProps {
  onNextPhase: () => void;
}

const VotingScreen: React.FC<VotingScreenProps> = ({ onNextPhase }) => {
  const [myVote, setMyVote] = useState<string | null>(null);
  const [players] = useState([
    { id: 1, name: "Host", votes: 0 },
    { id: 2, name: "Jugador 2", votes: 1 },
    { id: 3, name: "Jugador 3", votes: 2 },
  ]);

  const handleVote = (playerName: string) => {
    setMyVote(playerName);
  };

  const handleNextPhase = () => {
    onNextPhase();
  };

  return (
    <GameLayout
      title="🗳️ Fase de Votación"
      subtitle="Vota por quién crees que es el undercover"
      maxWidth="2xl"
    >
      {/* Instrucciones */}
      <Card variant="glass" className="text-center mb-6 p-6">
        <div className="text-6xl mb-4 animate-pulse">🗳️</div>
        <h2 className="text-2xl font-bold text-white mb-2">
          Votación en curso
        </h2>
        <p className="text-white/90">
          Vota por quién crees que es el undercover
        </p>
      </Card>

      {/* Mi voto actual */}
      {myVote && (
        <Card variant="elevated" className="mb-6 p-4 text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="text-2xl">🗳️</span>
            <span className="text-lg font-semibold">
              Tu voto: <strong className="text-primary">{myVote}</strong>
            </span>
            <Button
              variant="outline"
              size="small"
              onClick={() => setMyVote(null)}
            >
              Cambiar
            </Button>
          </div>
        </Card>
      )}

      {/* Lista de jugadores para votar */}
      <Card variant="elevated" className="mb-6 p-6">
        <h3 className="text-xl font-bold mb-4">Jugadores Disponibles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {players.map((player) => {
            const isVotedFor = myVote === player.name;
            const isMe = player.name === "Host";

            return (
              <div
                key={player.id}
                className={`p-4 rounded-lg border-2 transition-all ${
                  isVotedFor
                    ? "border-primary bg-primary/10 shadow-lg"
                    : "border-light-gray bg-light"
                } ${isMe ? "ring-2 ring-accent ring-offset-2" : ""}`}
              >
                <div className="text-center">
                  <div
                    className={`w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-bold ${
                      isVotedFor
                        ? "bg-primary text-white"
                        : "bg-light-gray text-gray-500"
                    }`}
                  >
                    {player.name.charAt(0).toUpperCase()}
                  </div>

                  <h4
                    className={`font-semibold ${
                      isMe ? "text-accent" : "text-gray-700"
                    }`}
                  >
                    {player.name}
                    {isMe && " (TÚ)"}
                  </h4>

                  <div className="mt-2 mb-3">
                    <span className="inline-block px-2 py-1 text-xs font-medium bg-secondary text-white rounded-full">
                      🗳️ {player.votes} voto{player.votes !== 1 ? "s" : ""}
                    </span>
                  </div>

                  {!isMe && (
                    <Button
                      variant={isVotedFor ? "danger" : "outline"}
                      size="small"
                      fullWidth
                      onClick={() => handleVote(player.name)}
                      className="transition-all"
                    >
                      {isVotedFor ? "🗳️ Votado" : "🗳️ Votar"}
                    </Button>
                  )}

                  {isMe && (
                    <span className="inline-block px-2 py-1 text-xs font-medium bg-accent text-white rounded-full">
                      ⭐ TÚ
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Botón de siguiente fase */}
      <div className="text-center">
        <Button
          variant="primary"
          size="large"
          fullWidth
          onClick={handleNextPhase}
          className="text-xl py-4"
        >
          ➡️ Siguiente Fase
        </Button>
      </div>
    </GameLayout>
  );
};

export default VotingScreen;
