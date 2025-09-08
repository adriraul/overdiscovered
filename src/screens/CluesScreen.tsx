import React, { useState } from "react";
import GameLayout from "../components/GameLayout";
import Button from "../components/Button";
import Card from "../components/Card";

interface CluesScreenProps {
  onNextPhase: () => void;
}

const CluesScreen: React.FC<CluesScreenProps> = ({
  onNextPhase,
}) => {
  const [clue, setClue] = useState("");
  const [clues, setClues] = useState([
    { player: "Host", clue: "Bebida caliente por la mañana" },
    { player: "Jugador 2", clue: "Se sirve en taza" },
    { player: "Jugador 3", clue: "Tiene cafeína" },
  ]);

  const handleSubmitClue = () => {
    if (clue.trim()) {
      setClues(prev => [...prev, { player: "TÚ", clue: clue.trim() }]);
      setClue("");
    }
  };

  return (
    <GameLayout
      title="💭 Fase de Pistas"
      subtitle="Cada jugador da una pista sobre su palabra"
      maxWidth="2xl"
    >
      {/* Instrucciones */}
      <Card variant="glass" className="text-center mb-6 p-6">
        <div className="text-6xl mb-4 animate-pulse">🎭</div>
        <h2 className="text-2xl font-bold text-white mb-2">
          Fase de Pistas
        </h2>
        <p className="text-white/90">
          Da una pista sutil sobre tu palabra sin ser demasiado obvio
        </p>
      </Card>

      {/* Input de pista */}
      <Card variant="elevated" className="mb-6 p-6">
        <h3 className="text-xl font-bold mb-4">Tu Pista</h3>
        <div className="flex gap-4">
          <input
            type="text"
            value={clue}
            onChange={(e) => setClue(e.target.value)}
            placeholder="Escribe tu pista aquí..."
            className="flex-1 input"
            maxLength={100}
          />
          <Button
            variant="primary"
            onClick={handleSubmitClue}
            disabled={!clue.trim()}
          >
            Enviar
          </Button>
        </div>
      </Card>

      {/* Lista de pistas */}
      <Card variant="elevated" className="mb-6 p-6">
        <h3 className="text-xl font-bold mb-4">Pistas de los Jugadores</h3>
        <div className="space-y-3">
          {clues.map((item, index) => (
            <div
              key={index}
              className={`p-3 rounded-lg border ${
                item.player === "TÚ"
                  ? "border-primary bg-primary/10"
                  : "border-light-gray bg-light"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-700">
                  {item.player}
                </span>
                <span className="text-sm text-gray-500">
                  {item.player === "TÚ" ? "✅ Enviada" : "⏳ Pendiente"}
                </span>
              </div>
              {item.clue && (
                <p className="text-gray-800 mt-1">{item.clue}</p>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Botón de siguiente fase */}
      <div className="text-center">
        <Button
          variant="primary"
          size="large"
          fullWidth
          onClick={onNextPhase}
          className="text-xl py-4"
        >
          ➡️ Siguiente Fase
        </Button>
      </div>
    </GameLayout>
  );
};

export default CluesScreen;
