import { useState, useCallback } from "react";
import type {
  GameState,
  GameConfig,
  Player,
  WordPair,
  PlayerRole,
} from "../types/game";
import wordsData from "../data/words.json";

const initialGameState: GameState = {
  players: [],
  currentRound: 1,
  currentPhase: "setup",
  selectedWordPair: null,
  eliminatedPlayers: [],
  gameStatus: "setup",
  winner: null,
};

export const useGame = () => {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [gameConfig, setGameConfig] = useState<GameConfig>({
    totalPlayers: 6,
    undercoverCount: 1,
    mrWhiteCount: 0,
    citizenCount: 5,
  });

  // Generar jugadores automáticamente
  const generatePlayers = useCallback((config: GameConfig) => {
    const players: Player[] = [];

    for (let i = 1; i <= config.totalPlayers; i++) {
      players.push({
        id: i,
        name: `Player ${i}`,
        role: "citizen",
        isAlive: true,
        isEliminated: false,
        isHost: i === 0, // El primer jugador es el host
      });
    }

    return players;
  }, []);

  // Asignar roles a los jugadores
  const assignRoles = useCallback((players: Player[], config: GameConfig) => {
    const shuffledPlayers = [...players].sort(() => Math.random() - 0.5);
    const updatedPlayers = [...players];

    let undercoverAssigned = 0;
    let mrWhiteAssigned = 0;

    // Asignar undercovers
    for (let i = 0; i < config.undercoverCount; i++) {
      if (undercoverAssigned < config.undercoverCount) {
        updatedPlayers[shuffledPlayers[i].id - 1].role = "undercover";
        undercoverAssigned++;
      }
    }

    // Asignar Mr. White
    for (
      let i = config.undercoverCount;
      i < config.undercoverCount + config.mrWhiteCount;
      i++
    ) {
      if (mrWhiteAssigned < config.mrWhiteCount) {
        updatedPlayers[shuffledPlayers[i].id - 1].role = "mrWhite";
        mrWhiteAssigned++;
      }
    }

    return updatedPlayers;
  }, []);

  // Seleccionar par de palabras aleatorio
  const selectRandomWordPair = useCallback((): WordPair => {
    const randomIndex = Math.floor(Math.random() * wordsData.wordPairs.length);
    return wordsData.wordPairs[randomIndex];
  }, []);

  // Asignar palabras a los jugadores
  const assignWords = useCallback((players: Player[], wordPair: WordPair) => {
    return players.map((player) => {
      if (player.role === "citizen") {
        return { ...player, word: wordPair.citizen };
      } else if (player.role === "undercover") {
        return { ...player, word: wordPair.undercover };
      } else {
        return { ...player, word: undefined }; // Mr. White no tiene palabra
      }
    });
  }, []);

  // Iniciar juego
  const startGame = useCallback(() => {
    const players = generatePlayers(gameConfig);
    const playersWithRoles = assignRoles(players, gameConfig);
    const wordPair = selectRandomWordPair();
    const playersWithWords = assignWords(playersWithRoles, wordPair);

    setGameState({
      ...initialGameState,
      players: playersWithWords,
      selectedWordPair: wordPair,
      currentPhase: "wordDistribution",
      gameStatus: "wordDistribution",
    });
  }, [
    gameConfig,
    generatePlayers,
    assignRoles,
    selectRandomWordPair,
    assignWords,
  ]);

  // Marcar palabra como vista
  const markWordSeen = useCallback((playerId: number) => {
    setGameState((prev) => ({
      ...prev,
      players: prev.players.map((player) =>
        player.id === playerId ? { ...player, wordSeen: true } : player
      ),
    }));
  }, []);

  // Comenzar ronda de pistas
  const startCluesPhase = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      currentPhase: "clues",
      gameStatus: "clues",
    }));
  }, []);

  // Comenzar votación
  const startVotingPhase = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      currentPhase: "voting",
      gameStatus: "voting",
    }));
  }, []);

  // Eliminar jugador
  const eliminatePlayer = useCallback((playerId: number) => {
    setGameState((prev) => {
      const updatedPlayers = prev.players.map((player) =>
        player.id === playerId
          ? { ...player, isAlive: false, isEliminated: true }
          : player
      );

      const eliminatedPlayer = prev.players.find((p) => p.id === playerId);
      const eliminatedPlayers = [...prev.eliminatedPlayers, eliminatedPlayer!];

      // Verificar condiciones de victoria
      const alivePlayers = updatedPlayers.filter((p) => p.isAlive);
      const aliveUndercovers = alivePlayers.filter(
        (p) => p.role === "undercover"
      );
      const aliveCitizens = alivePlayers.filter((p) => p.role === "citizen");

      let winner: PlayerRole | null = null;

      // Ciudadanos ganan si no quedan undercovers
      if (aliveUndercovers.length === 0) {
        winner = "citizen";
      }
      // Undercover ganan si son iguales en número a los ciudadanos
      else if (aliveUndercovers.length === aliveCitizens.length) {
        winner = "undercover";
      }

      return {
        ...prev,
        players: updatedPlayers,
        eliminatedPlayers,
        currentPhase: winner ? "gameOver" : "elimination",
        gameStatus: winner ? "gameOver" : "elimination",
        winner,
      };
    });
  }, []);

  // Reiniciar juego
  const resetGame = useCallback(() => {
    setGameState(initialGameState);
  }, []);

  // Actualizar configuración
  const updateConfig = useCallback((newConfig: Partial<GameConfig>) => {
    setGameConfig((prev) => {
      const updated = { ...prev, ...newConfig };
      // Calcular ciudadanos automáticamente
      updated.citizenCount =
        updated.totalPlayers - updated.undercoverCount - updated.mrWhiteCount;
      return updated;
    });
  }, []);

  return {
    gameState,
    gameConfig,
    startGame,
    markWordSeen,
    startCluesPhase,
    startVotingPhase,
    eliminatePlayer,
    resetGame,
    updateConfig,
  };
};
