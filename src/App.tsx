import { useState } from "react";
import { useGame } from "./hooks/useGame";
import HomeScreen from "./screens/HomeScreen";
import GameSetupScreen from "./screens/GameSetupScreen";
import WordDistributionScreen from "./screens/WordDistributionScreen";
import CluesScreen from "./screens/CluesScreen";
import VotingScreen from "./screens/VotingScreen";
import GameOverScreen from "./screens/GameOverScreen";
import "./index.css";

type GameScreen =
  | "home"
  | "setup"
  | "wordDistribution"
  | "clues"
  | "voting"
  | "gameOver";

function App() {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>("home");
  const {
    gameState,
    gameConfig,
    startGame,
    markWordSeen,
    eliminatePlayer,
    resetGame,
    updateConfig,
  } = useGame();

  const handleStartGame = () => {
    setCurrentScreen("setup");
  };

  const handleShowRules = () => {
    // TODO: Implementar pantalla de reglas en FASE 2
    alert("Las reglas se implementarán en la FASE 2");
  };

  const handleShowSettings = () => {
    // TODO: Implementar pantalla de ajustes en FASE 2
    alert("Los ajustes se implementarán en la FASE 2");
  };

  const handleSetupComplete = () => {
    startGame();
    setCurrentScreen("wordDistribution");
  };

  const handleBackToHome = () => {
    setCurrentScreen("home");
    resetGame();
  };

  const handleWordDistributionComplete = () => {
    setCurrentScreen("clues");
  };

  const handleCluesComplete = () => {
    setCurrentScreen("voting");
  };

  const handleVotingComplete = (playerId: number) => {
    eliminatePlayer(playerId);

    // Verificar si el juego ha terminado
    if (gameState.winner) {
      setCurrentScreen("gameOver");
    } else {
      // Continuar con la siguiente ronda
      setCurrentScreen("clues");
    }
  };

  const handlePlayAgain = () => {
    // Reiniciar con la misma configuración
    startGame();
    setCurrentScreen("wordDistribution");
  };

  const handleNewGame = () => {
    resetGame();
    setCurrentScreen("setup");
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case "home":
        return (
          <HomeScreen
            onStartGame={handleStartGame}
            onShowRules={handleShowRules}
            onShowSettings={handleShowSettings}
          />
        );

      case "setup":
        return (
          <GameSetupScreen
            gameConfig={gameConfig}
            onUpdateConfig={updateConfig}
            onStartGame={handleSetupComplete}
            onBack={handleBackToHome}
          />
        );

      case "wordDistribution":
        return (
          <WordDistributionScreen
            players={gameState.players}
            wordPair={gameState.selectedWordPair!}
            onWordSeen={markWordSeen}
            onStartClues={handleWordDistributionComplete}
          />
        );

      case "clues":
        return (
          <CluesScreen
            players={gameState.players}
            currentRound={gameState.currentRound}
            onStartVoting={handleCluesComplete}
          />
        );

      case "voting":
        return (
          <VotingScreen
            players={gameState.players}
            currentRound={gameState.currentRound}
            onEliminatePlayer={handleVotingComplete}
          />
        );

      case "gameOver":
        return (
          <GameOverScreen
            players={gameState.players}
            wordPair={gameState.selectedWordPair!}
            winner={gameState.winner!}
            onPlayAgain={handlePlayAgain}
            onNewGame={handleNewGame}
          />
        );

      default:
        return (
          <HomeScreen
            onStartGame={handleStartGame}
            onShowRules={handleShowRules}
            onShowSettings={handleShowSettings}
          />
        );
    }
  };

  return <div className="App">{renderScreen()}</div>;
}

export default App;
