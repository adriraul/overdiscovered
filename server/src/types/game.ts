export interface WordPair {
  id: string;
  citizen: string;
  undercover: string;
  category: string;
  language: string;
  difficulty: "easy" | "medium" | "hard";
}

export type PlayerRole = "citizen" | "undercover" | "mrWhite";

export interface Player {
  id: string;
  name: string;
  role: "citizen" | "undercover" | "mrWhite";
  word?: string | undefined; // Hacer explícitamente opcional
  isHost: boolean;
  isConnected: boolean;
  socketId: string;
  lastSeen: Date;
  wordSeen: boolean;
  order?: number; // Añadir orden del turno
  isAlive: boolean; // Si el jugador está vivo o eliminado
}

export interface GameConfig {
  totalPlayers: number;
  undercoverCount: number;
  mrWhiteCount: number;
  citizenCount: number;
  timers: {
    clues: number; // segundos para pistas
    voting: number; // segundos para votación
    tiebreak: number; // segundos para desempate
  };
  options: {
    showVoteCounts: boolean;
    revealAtEnd: boolean;
    showWordsAtEnd: boolean;
    allowSpectators: boolean;
  };
}

export interface GameState {
  gameStatus:
    | "lobby"
    | "wordDistribution"
    | "clues"
    | "voting"
    | "tiebreak"
    | "elimination"
    | "gameOver";
  currentPhase:
    | "lobby"
    | "wordDistribution"
    | "clues"
    | "voting"
    | "tiebreak"
    | "elimination"
    | "gameOver";
  currentRound: number;
  players: Player[];
  selectedWordPair: WordPair | null;
  config: GameConfig;
  winner?: "citizens" | "undercover" | "mrWhite";
  startedAt?: Date | undefined; // Hacer explícitamente opcional
  endedAt?: Date | undefined; // Hacer explícitamente opcional
  currentTurn?: number; // Añadir turno actual
  votes?: Vote[]; // Votos de la ronda actual
  lastEliminatedPlayer?: Player; // Último jugador eliminado
  gameOverReason?: string; // Razón del fin del juego
  gameDuration?: number; // Duración del juego en segundos
  tiedPlayers?: Player[]; // Jugadores empatados en caso de empate
}

export type GamePhase =
  | "lobby"
  | "setup"
  | "wordDistribution"
  | "clues"
  | "voting"
  | "elimination"
  | "gameOver";

export interface Vote {
  voterId: string;
  voterName: string;
  targetId: string;
  targetName: string;
  timestamp?: Date;
}

export interface Hint {
  playerId: string;
  text: string;
  timestamp: Date;
  round: number;
}

export interface Room {
  id: string;
  code: string;
  name: string | undefined;
  gameState: GameState;
  isPublic: boolean;
  maxPlayers: number;
  createdAt: Date;
  lastActivity: Date;
}

export interface SocketEvents {
  // Cliente → Servidor
  "host:create_room": (data: {
    name?: string;
    maxPlayers: number;
    isPublic: boolean;
  }) => void;
  "player:join_room": (data: { roomCode: string; playerName: string }) => void;
  "host:update_config": (data: Partial<GameConfig>) => void;
  "host:start_game": () => void;
  "player:ack_word_seen": () => void;
  "player:submit_hint": (data: { text: string }) => void;
  "host:skip_turn": (data: { playerId: string }) => void;
  "player:cast_vote": (data: { targetId: string }) => void;
  "host:close_votes": () => void;
  "host:tie_break_decision": (data: { playerId: string }) => void;
  "host:rematch": () => void;
  "host:reset": () => void;
  "player:disconnect": () => void;

  // Servidor → Cliente
  "server:room_created": (data: { room: Room }) => void;
  "server:player_joined": (data: { player: Player; room: Room }) => void;
  "server:player_left": (data: { playerId: string; room: Room }) => void;
  "server:config_updated": (data: { config: GameConfig }) => void;
  "server:game_started": (data: { gameState: GameState }) => void;
  "server:word_assigned": (data: { role: PlayerRole; word?: string }) => void;
  "server:round_started": (data: { round: number; phase: GamePhase }) => void;
  "server:hint_submitted": (data: { hint: Hint }) => void;
  "server:turn_skipped": (data: { playerId: string }) => void;
  "server:voting_started": (data: { players: Player[] }) => void;
  "server:vote_received": (data: { vote: Vote }) => void;
  "server:voting_closed": (data: {
    votes: Vote[];
    eliminatedPlayer: Player;
  }) => void;
  "server:tie_break_required": (data: { tiedPlayers: Player[] }) => void;
  "server:game_over": (data: {
    winner: PlayerRole;
    finalState: GameState;
  }) => void;
  "server:error": (data: { message: string; code?: string }) => void;
}

export interface ServerToClientEvents {
  room_created: (data: { room: Room }) => void;
  player_joined: (data: { player: Player; room: Room }) => void;
  player_left: (data: { playerId: string; room: Room }) => void;
  config_updated: (data: { config: GameConfig }) => void;
  game_started: (data: { gameState: GameState }) => void;
  word_assigned: (data: { role: PlayerRole; word?: string }) => void;
  round_started: (data: { round: number; phase: GamePhase }) => void;
  hint_submitted: (data: { hint: Hint }) => void;
  turn_skipped: (data: { playerId: string }) => void;
  voting_started: (data: { players: Player[] }) => void;
  vote_received: (data: { vote: Vote }) => void;
  voting_closed: (data: { votes: Vote[]; eliminatedPlayer: Player }) => void;
  tie_break_required: (data: { tiedPlayers: Player[] }) => void;
  game_over: (data: { winner: PlayerRole; finalState: GameState }) => void;
  error: (data: { message: string; code?: string }) => void;
}

export interface ClientToServerEvents {
  host_create_room: (data: {
    name?: string;
    maxPlayers: number;
    isPublic: boolean;
  }) => void;
  player_join_room: (data: { roomCode: string; playerName: string }) => void;
  host_update_config: (data: Partial<GameConfig>) => void;
  host_start_game: () => void;
  player_ack_word_seen: () => void;
  player_submit_hint: (data: { text: string }) => void;
  host_skip_turn: (data: { playerId: string }) => void;
  player_cast_vote: (data: { targetId: string }) => void;
  host_close_votes: () => void;
  host_tie_break_decision: (data: { playerId: string }) => void;
  host_rematch: () => void;
  host_reset: () => void;
  disconnect: () => void;
}
