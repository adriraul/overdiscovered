import { useState } from "react";
import HomeScreen from "./screens/HomeScreen";
import LobbyScreen from "./screens/LobbyScreen";
import RoomWaitingScreen from "./screens/RoomWaitingScreen";
import WordDistributionScreen from "./screens/WordDistributionScreen";
import CluesScreen from "./screens/CluesScreen";
import VotingScreen from "./screens/VotingScreen";
import EliminationScreen from "./screens/EliminationScreen";
import GameOverScreen from "./screens/GameOverScreen";

type GameScreen =
  | "home"
  | "lobby"
  | "roomWaiting"
  | "wordDistribution"
  | "clues"
  | "voting"
  | "elimination"
  | "gameOver";

function App() {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>("home");
  const [roomCode, setRoomCode] = useState<string>("");

  const handleStartGame = () => {
    setCurrentScreen("lobby");
  };

  const handleJoinGame = () => {
    setCurrentScreen("lobby");
  };

  const handleShowRules = () => {
    alert("Las reglas se implementarán en la FASE 2");
  };

  const handleRoomCreated = (code: string) => {
    setRoomCode(code);
    setCurrentScreen("roomWaiting");
  };

  const handleJoinSuccess = (code: string) => {
    setRoomCode(code);
    setCurrentScreen("roomWaiting");
  };

  const handleBackToHome = () => {
    setCurrentScreen("home");
  };

  const handleBackToLobby = () => {
    setCurrentScreen("lobby");
    setRoomCode("");
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case "home":
        return (
          <HomeScreen
            onStartGame={handleStartGame}
            onJoinGame={handleJoinGame}
            onShowRules={handleShowRules}
          />
        );
      
      case "lobby":
        return (
          <LobbyScreen
            onBack={handleBackToHome}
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
      
      case "wordDistribution":
        return (
          <WordDistributionScreen
            onNextPhase={() => setCurrentScreen("clues")}
          />
        );
      
      case "clues":
        return (
          <CluesScreen
            onNextPhase={() => setCurrentScreen("voting")}
          />
        );
      
      case "voting":
        return (
          <VotingScreen
            onNextPhase={() => setCurrentScreen("elimination")}
          />
        );
      
      case "elimination":
        return (
          <EliminationScreen
            onNextPhase={() => setCurrentScreen("voting")}
          />
        );
      
      case "gameOver":
        return (
          <GameOverScreen
            onNewGame={() => setCurrentScreen("lobby")}
            onBackToLobby={handleBackToLobby}
          />
        );
      
      default:
        return (
          <HomeScreen
            onStartGame={handleStartGame}
            onJoinGame={handleJoinGame}
            onShowRules={handleShowRules}
          />
        );
    }
  };

  return (
    <div className="App">
      {renderScreen()}
    </div>
  );
}

export default App;
