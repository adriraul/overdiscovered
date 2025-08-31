import { Room, Player, GameState, GameConfig } from "../types/game.js";
import { selectRandomWordPair } from "../utils/wordUtils.js";

// Función simple para generar códigos de sala
function generateRoomCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export class RoomManager {
  private rooms: Map<string, Room> = new Map();
  private roomCodes: Map<string, string> = new Map(); // code -> roomId

  /**
   * Crea una nueva sala
   */
  createRoom(
    hostName: string,
    maxPlayers: number,
    isPublic: boolean,
    roomName?: string
  ): Room {
    const roomId = this.generateRoomId();
    const roomCode = this.generateUniqueRoomCode();

    const host: Player = {
      id: this.generatePlayerId(),
      socketId: "", // Se asignará cuando se conecte
      name: hostName,
      role: "citizen",
      word: undefined, // No tiene palabra hasta que comience el juego
      isHost: true,
      isConnected: false,
      lastSeen: new Date(),
      wordSeen: false,
      isAlive: true, // El host está vivo por defecto
    };

    const defaultConfig: GameConfig = {
      totalPlayers: maxPlayers,
      undercoverCount: 1,
      mrWhiteCount: 0,
      citizenCount: maxPlayers - 1,
      timers: {
        clues: 60,
        voting: 45,
        tiebreak: 20,
      },
      options: {
        showVoteCounts: false,
        revealAtEnd: true,
        showWordsAtEnd: true,
        allowSpectators: false,
      },
    };

    const gameState: GameState = {
      gameStatus: "lobby",
      currentPhase: "lobby",
      currentRound: 1,
      players: [host],
      selectedWordPair: null,
      config: defaultConfig,
      startedAt: undefined,
      endedAt: undefined,
    };

    const room: Room = {
      id: roomId,
      code: roomCode,
      name: roomName || undefined,
      gameState,
      isPublic,
      maxPlayers,
      createdAt: new Date(),
      lastActivity: new Date(),
    };

    this.rooms.set(roomId, room);
    this.roomCodes.set(roomCode, roomId);

    console.log(`🏠 Sala creada: ${roomCode} (${roomId}) por ${hostName}`);
    return room;
  }

  /**
   * Obtiene una sala por código
   */
  getRoomByCode(code: string): Room | undefined {
    const roomId = this.roomCodes.get(code);
    if (!roomId) return undefined;
    return this.rooms.get(roomId);
  }

  /**
   * Obtiene una sala por ID
   */
  getRoomById(id: string): Room | undefined {
    return this.rooms.get(id);
  }

  /**
   * Añade un jugador a una sala
   */
  addPlayerToRoom(
    roomCode: string,
    playerName: string,
    socketId: string
  ): { room: Room; player: Player } | null {
    const room = this.getRoomByCode(roomCode);
    if (!room) return null;

    // Verificar que la sala no esté llena
    if (room.gameState.players.length >= room.maxPlayers) {
      return null;
    }

    // Verificar que el nombre no esté duplicado
    if (room.gameState.players.some((p) => p.name === playerName)) {
      return null;
    }

    const player: Player = {
      id: this.generatePlayerId(),
      socketId,
      name: playerName,
      role: "citizen",
      word: undefined, // No tiene palabra hasta que comience el juego
      isHost: false,
      isConnected: true,
      lastSeen: new Date(),
      wordSeen: false,
      isAlive: true, // El jugador está vivo por defecto
    };

    room.gameState.players.push(player);
    room.lastActivity = new Date();

    console.log(`👤 Jugador ${playerName} añadido a sala ${roomCode}`);
    return { room, player };
  }

  /**
   * Actualiza la configuración de una sala
   */
  updateRoomConfig(roomId: string, config: Partial<GameConfig>): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    // Validar la configuración
    const newConfig = { ...room.gameState.config, ...config };
    if (
      newConfig.undercoverCount +
        newConfig.mrWhiteCount +
        newConfig.citizenCount !==
      newConfig.totalPlayers
    ) {
      return false;
    }

    if (
      newConfig.undercoverCount < 1 ||
      newConfig.undercoverCount >= newConfig.citizenCount
    ) {
      return false;
    }

    room.gameState.config = newConfig;
    room.lastActivity = new Date();

    console.log(`⚙️ Configuración actualizada en sala ${room.code}`);
    return true;
  }

  /**
   * Inicia el juego en una sala
   */
  startGame(roomId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    // Verificar que haya suficientes jugadores
    if (room.gameState.players.length < 4) {
      return false;
    }

    // Verificar que todos estén conectados
    if (room.gameState.players.some((p) => !p.isConnected)) {
      return false;
    }

    // Seleccionar par de palabras
    const wordPair = selectRandomWordPair();
    room.gameState.selectedWordPair = wordPair;

    // Asignar roles aleatoriamente
    this.assignRoles(room, room.gameState.config);

    // Cambiar estado del juego
    room.gameState.gameStatus = "wordDistribution";
    room.gameState.currentPhase = "wordDistribution";
    room.gameState.startedAt = new Date();
    room.lastActivity = new Date();

    console.log(`🎮 Juego iniciado en sala ${room.code}`);
    return true;
  }

  /**
   * Marca que un jugador ha visto su palabra
   */
  markWordSeen(roomId: string, playerId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    const player = room.gameState.players.find((p) => p.id === playerId);
    if (!player) return false;

    player.wordSeen = true;
    room.lastActivity = new Date();

    // Verificar si todos han visto su palabra
    const allWordsSeen = room.gameState.players.every((p) => p.wordSeen);
    if (allWordsSeen) {
      room.gameState.gameStatus = "clues";
      room.gameState.currentPhase = "clues";
      console.log(`💡 Todos han visto su palabra en sala ${room.code}`);
    }

    return true;
  }

  /**
   * Elimina un jugador de una sala
   */
  removePlayerFromRoom(roomId: string, playerId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    const playerIndex = room.gameState.players.findIndex(
      (p) => p.id === playerId
    );
    if (playerIndex === -1) return false;

    const player = room.gameState.players[playerIndex];
    room.gameState.players.splice(playerIndex, 1);

    // Si era el host, transferir a otro jugador
    if (player && player.isHost && room.gameState.players.length > 0) {
      const newHost = room.gameState.players[0];
      if (newHost) {
        newHost.isHost = true;
        console.log(
          `👑 Host transferido a ${newHost.name} en sala ${room.code}`
        );
      }
    }

    // Si no quedan jugadores, eliminar la sala
    if (room.gameState.players.length === 0) {
      this.deleteRoom(roomId);
      console.log(`🗑️ Sala ${room.code} eliminada (sin jugadores)`);
    } else {
      room.lastActivity = new Date();
    }

    if (player) {
      console.log(`👋 Jugador ${player.name} removido de sala ${room.code}`);
    }
    return true;
  }

  /**
   * Elimina una sala
   */
  deleteRoom(roomId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    this.rooms.delete(roomId);
    this.roomCodes.delete(room.code);
    console.log(`🗑️ Sala ${room.code} eliminada`);
    return true;
  }

  /**
   * Obtiene el número de salas
   */
  getRoomCount(): number {
    return this.rooms.size;
  }

  /**
   * Obtiene el número total de jugadores
   */
  getTotalPlayerCount(): number {
    let total = 0;
    for (const room of this.rooms.values()) {
      total += room.gameState.players.length;
    }
    return total;
  }

  /**
   * Obtiene las salas públicas
   */
  getPublicRooms(): Room[] {
    return Array.from(this.rooms.values())
      .filter((room) => room.isPublic)
      .map((room) => ({
        ...room,
        gameState: {
          ...room.gameState,
          players: room.gameState.players.map((p) => ({
            ...p,
            word: undefined, // No mostrar palabras en salas públicas
            role: "citizen" as const, // No mostrar roles reales
          })),
        },
      }));
  }

  /**
   * Limpia salas inactivas (más de 1 hora sin actividad)
   */
  cleanupInactiveRooms(): void {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    for (const [roomId, room] of this.rooms.entries()) {
      if (room.lastActivity < oneHourAgo) {
        this.deleteRoom(roomId);
        console.log(`🧹 Sala ${room.code} limpiada por inactividad`);
      }
    }
  }

  // Métodos privados
  private generateRoomId(): string {
    return `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generatePlayerId(): string {
    return `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateUniqueRoomCode(): string {
    let code: string;
    do {
      code = generateRoomCode();
    } while (this.roomCodes.has(code));
    return code;
  }

  private assignRoles(room: Room, config: GameConfig): void {
    const players = [...room.gameState.players];

    // Asegurar que todos los jugadores estén vivos al inicio del juego
    players.forEach((player) => {
      player.isAlive = true;
    });

    const shuffled = players.sort(() => Math.random() - 0.5);

    let undercoverAssigned = 0;
    let mrWhiteAssigned = 0;

    // Asignar undercovers
    for (let i = 0; i < config.undercoverCount && i < shuffled.length; i++) {
      if (undercoverAssigned < config.undercoverCount) {
        const player = shuffled[i];
        if (player && room.gameState.selectedWordPair) {
          player.role = "undercover";
          player.word = room.gameState.selectedWordPair.undercover;
          undercoverAssigned++;
        }
      }
    }

    // Asignar Mr. White
    for (
      let i = config.undercoverCount;
      i < config.undercoverCount + config.mrWhiteCount && i < shuffled.length;
      i++
    ) {
      if (mrWhiteAssigned < config.mrWhiteCount) {
        const player = shuffled[i];
        if (player) {
          player.role = "mrWhite";
          player.word = undefined; // Mr. White no tiene palabra
          mrWhiteAssigned++;
        }
      }
    }

    // Los demás son ciudadanos
    for (
      let i = config.undercoverCount + config.mrWhiteCount;
      i < shuffled.length;
      i++
    ) {
      const player = shuffled[i];
      if (player && room.gameState.selectedWordPair) {
        player.role = "citizen";
        player.word = room.gameState.selectedWordPair.citizen;
      }
    }

    console.log(
      `🎭 Roles asignados en sala ${room.code}: ${config.undercoverCount} undercover, ${config.mrWhiteCount} Mr. White, ${config.citizenCount} ciudadanos`
    );
  }
}
