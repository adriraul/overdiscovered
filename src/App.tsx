import { useState } from "react";
import { useGame } from "./hooks/useGame";
import HomeScreen from "./screens/HomeScreen";
import GameSetupScreen from "./screens/GameSetupScreen";
import WordDistributionScreen from "./screens/WordDistributionScreen";
import CluesScreen from "./screens/CluesScreen";
import VotingScreen from "./screens/VotingScreen";
import GameOverScreen from "./screens/GameOverScreen";
import LobbyScreen from "./screens/LobbyScreen";
import RoomWaitingScreen from "./screens/RoomWaitingScreen";
import "./index.css";

type GameScreen =
  | "home"
  | "lobby"
  | "roomWaiting"
  | "setup"
  | "wordDistribution"
  | "clues"
  | "voting"
  | "gameOver";

function App() {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>("home");
  const [roomCode, setRoomCode] = useState<string>("");
  const {
    gameState,
    gameConfig,
    startGame,
    eliminatePlayer,
    resetGame,
    updateConfig,
  } = useGame();

  const handleStartGame = () => {
    setCurrentScreen("lobby");
  };

  const handleShowRules = () => {
    alert("Las reglas se implementarán en la FASE 2");
  };

  const handleShowSettings = () => {
    alert("Los ajustes se implementarán en la FASE 2");
  };

  const handleRoomCreated = (code: string) => {
    console.log("App: handleRoomCreated llamado con código:", code);
    setRoomCode(code);
    console.log("App: roomCode establecido, cambiando a roomWaiting");
    setCurrentScreen("roomWaiting");
    console.log("App: currentScreen cambiado a roomWaiting");
  };

  const handleJoinSuccess = (code: string) => {
    console.log("App: handleJoinSuccess con código:", code);
    setRoomCode(code);
    setCurrentScreen("roomWaiting");
  };

  const handleSetupComplete = () => {
    startGame();
    setCurrentScreen("wordDistribution");
  };

  const handleBackToHome = () => {
    setCurrentScreen("home");
    resetGame();
  };

  const handleBackToLobby = () => {
    setCurrentScreen("lobby");
    setRoomCode("");
  };

  const handleVotingComplete = (playerId: number) => {
    eliminatePlayer(playerId);

    if (gameState.winner) {
      setCurrentScreen("gameOver");
    } else {
      setCurrentScreen("clues");
    }
  };

  const handlePlayAgain = () => {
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
      case "lobby":
        return (
          <LobbyScreen
            onBack={() => setCurrentScreen("home")}
            onRoomCreated={handleRoomCreated}
            onJoinSuccess={handleJoinSuccess}
          />
        );
      case "roomWaiting":
        return (
          <RoomWaitingScreen
            roomCode={roomCode}
            onBack={handleBackToLobby}
            onGameStarted={() => setCurrentScreen("wordDistribution")}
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
            onNextPhase={() => setCurrentScreen("clues")}
          />
        );
      case "clues":
        return <CluesScreen onNextPhase={() => setCurrentScreen("voting")} />;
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
