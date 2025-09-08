import React, { useState } from "react";
import GameLayout from "../components/GameLayout";
import Button from "../components/Button";
import Card from "../components/Card";

interface WordDistributionScreenProps {
  onNextPhase: () => void;
}

const WordDistributionScreen: React.FC<WordDistributionScreenProps> = ({
  onNextPhase,
}) => {
  const [wordSeen, setWordSeen] = useState(false);

  const handleWordSeen = () => {
    setWordSeen(true);
  };

  return (
    <GameLayout
      title="📝 Distribución de Palabras"
      subtitle="Cada jugador verá su palabra y rol en secreto"
      maxWidth="2xl"
    >
      {/* Instrucciones */}
      <Card variant="glass" className="text-center mb-6 p-8">
        <div className="text-6xl mb-4">🎭</div>
        <h2 className="text-2xl font-bold text-white mb-4">
          Distribución de Palabras
        </h2>
        <p className="text-white/90 text-lg">
          Pasa el dispositivo a cada jugador para que vea su palabra y rol en secreto
        </p>
      </Card>

      {/* Palabra secreta */}
      <Card variant="elevated" className="text-center mb-6 p-8">
        <div className="text-6xl mb-4">🔐</div>
        <h3 className="text-xl font-bold mb-4">Tu Palabra Secreta</h3>
        <p className="text-gray-600 mb-6">
          Haz clic en el botón para ver tu palabra
        </p>
        
        {!wordSeen ? (
          <Button
            variant="primary"
            size="large"
            onClick={handleWordSeen}
            className="text-xl py-4"
          >
            👁️ Ver Palabra
          </Button>
        ) : (
          <div className="space-y-4">
            <div className="text-4xl font-bold text-primary mb-2">
              CAFÉ
            </div>
            <p className="text-lg text-gray-700">
              Eres un <strong className="text-success">Ciudadano</strong>
            </p>
            <p className="text-sm text-gray-500">
              Tu objetivo es identificar a los undercover
            </p>
          </div>
        )}
      </Card>

      {/* Confirmación */}
      {wordSeen && (
        <Card variant="elevated" className="mb-6 p-6 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h3 className="text-xl font-bold mb-2">¡Palabra confirmada!</h3>
          <p className="text-gray-600 mb-4">
            Has visto tu palabra. Espera a que todos los jugadores terminen.
          </p>
        </Card>
      )}

      {/* Botón de siguiente fase */}
      <div className="text-center">
        <Button
          variant="primary"
          size="large"
          fullWidth
          onClick={onNextPhase}
          disabled={!wordSeen}
          className="text-xl py-4"
        >
          ➡️ Siguiente Fase
        </Button>
      </div>
    </GameLayout>
  );
};

export default WordDistributionScreen;
