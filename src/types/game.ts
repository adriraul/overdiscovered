export interface WordPair {
  citizen: string;
  undercover: string;
  category: string;
}

export type PlayerRole = 'citizen' | 'undercover' | 'mrWhite';

export interface Player {
  id: number;
  name: string;
  role: PlayerRole;
  word?: string;
  isAlive: boolean;
  isEliminated: boolean;
  isHost: boolean;
}

export interface GameConfig {
  totalPlayers: number;
  undercoverCount: number;
  mrWhiteCount: number;
  citizenCount: number;
}

export interface GameState {
  players: Player[];
  currentRound: number;
  currentPhase: GamePhase;
  selectedWordPair: WordPair | null;
  eliminatedPlayers: Player[];
  gameStatus: 'setup' | 'wordDistribution' | 'clues' | 'voting' | 'elimination' | 'gameOver';
  winner: PlayerRole | null;
}

export type GamePhase = 
  | 'setup'
  | 'wordDistribution'
  | 'clues'
  | 'voting'
  | 'elimination'
  | 'gameOver';

export interface Vote {
  voterId: number;
  targetId: number;
}

export interface Hint {
  playerId: number;
  text: string;
  timestamp: number;
}
