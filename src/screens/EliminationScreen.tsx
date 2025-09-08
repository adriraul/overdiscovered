import React, { useState } from "react";
import GameLayout from "../components/GameLayout";
import Card from "../components/Card";

interface EliminationScreenProps {
  onNextPhase: () => void;
}

const EliminationScreen: React.FC<EliminationScreenProps> = ({
  onNextPhase,
}) => {
  const [countdown, setCountdown] = useState(5);

  React.useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      onNextPhase();
    }
  }, [countdown, onNextPhase]);

  return (
    <GameLayout
      title="💀 Resultado de la Eliminación"
      subtitle="Un jugador ha sido eliminado"
      maxWidth="2xl"
    >
      {/* Jugador eliminado */}
      <Card variant="elevated" className="text-center mb-6 p-8">
        <div className="text-6xl mb-4">💀</div>
        <h2 className="text-2xl font-bold mb-4">Jugador Eliminado</h2>
        <div className="text-4xl font-bold text-danger mb-2">
          Jugador 2
        </div>
        <p className="text-gray-600">
          Ha sido eliminado por mayoría de votos
        </p>
      </Card>

      {/* Estado del juego */}
      <Card variant="elevated" className="mb-6 p-6">
        <h3 className="text-xl font-bold mb-4">Estado del Juego</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-success/20 p-4 rounded-lg">
            <div className="text-2xl font-bold text-success">2</div>
            <div className="text-sm text-success">Ciudadanos</div>
          </div>
          <div className="bg-danger/20 p-4 rounded-lg">
            <div className="text-2xl font-bold text-danger">1</div>
            <div className="text-sm text-danger">Undercover</div>
          </div>
          <div className="bg-warning/20 p-4 rounded-lg">
            <div className="text-2xl font-bold text-warning">0</div>
            <div className="text-sm text-warning">Mr. White</div>
          </div>
        </div>
      </Card>

      {/* Próxima fase */}
      <Card variant="outlined" className="text-center p-6">
        <h3 className="text-lg font-bold mb-2">Próxima Fase</h3>
        <p className="text-gray-600 mb-4">
          Continuando a la siguiente ronda en...
        </p>
        <div className="text-4xl font-bold text-primary">
          {countdown}
        </div>
      </Card>
    </GameLayout>
  );
};

export default EliminationScreen;
