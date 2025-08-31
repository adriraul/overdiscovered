import { Server, Socket } from "socket.io";
import { RoomManager } from "../models/RoomManager.js";
import { Room, Player } from "../types/game.js";
import { validatePlayerName, validateGameConfig } from "../utils/roomUtils.js";

export function setupSocketHandlers(
  io: Server,
  roomManager: RoomManager
): void {
  // Mapeo de socketId a información del jugador
  const playerSockets = new Map<string, { roomId: string; playerId: string }>();

  io.on("connection", (socket: Socket) => {
    console.log(`🔌 Nuevo socket conectado: ${socket.id}`);

    // Evento: Host crea una sala
    socket.on(
      "host:create_room",
      async (data: {
        name?: string;
        maxPlayers: number;
        isPublic: boolean;
      }) => {
        try {
          // Validar datos
          if (!data.maxPlayers || data.maxPlayers < 4 || data.maxPlayers > 20) {
            socket.emit("server:error", {
              message: "Número de jugadores inválido",
              code: "INVALID_PLAYER_COUNT",
            });
            return;
          }

          // Crear sala
          const room = roomManager.createRoom(
            "Host", // Nombre temporal, se actualizará cuando se conecte
            data.maxPlayers,
            data.isPublic,
            data.name
          );

          // Unir socket a la sala
          socket.join(room.id);

          // Actualizar socketId del host
          const host = room.gameState.players.find((p) => p.isHost);
          if (host) {
            host.socketId = socket.id;
            host.isConnected = true;
          }

          // Mapear socket a la sala
          playerSockets.set(socket.id, { roomId: room.id, playerId: host!.id });

          // Enviar confirmación
          socket.emit("server:room_created", { room });

          // Informar al host sobre su identidad
          if (host) {
            console.log(
              `🔑 Enviando server:you_are al host ${host.name} (${host.id})`
            );
            socket.emit("server:you_are", {
              playerId: host.id,
              isHost: true,
              roomCode: room.code,
            });
          } else {
            console.error("❌ No se encontró el host en la sala creada");
          }

          console.log(`🏠 Sala creada: ${room.code} por socket ${socket.id}`);
        } catch (error) {
          console.error("Error creando sala:", error);
          socket.emit("server:error", {
            message: "Error interno del servidor",
            code: "INTERNAL_ERROR",
          });
        }
      }
    );

    // Evento: Jugador se une a una sala
    socket.on(
      "player:join_room",
      async (data: { roomCode: string; playerName: string }) => {
        try {
          // Validar datos
          if (!data.roomCode || !data.playerName) {
            socket.emit("server:error", {
              message: "Código de sala y nombre requeridos",
              code: "MISSING_DATA",
            });
            return;
          }

          if (!validatePlayerName(data.playerName)) {
            socket.emit("server:error", {
              message: "Nombre de jugador inválido",
              code: "INVALID_PLAYER_NAME",
            });
            return;
          }

          // Buscar sala
          const room = roomManager.getRoomByCode(data.roomCode);
          if (!room) {
            socket.emit("server:error", {
              message: "Sala no encontrada",
              code: "ROOM_NOT_FOUND",
            });
            return;
          }

          // Verificar que la sala no esté en juego
          if (room.gameState.gameStatus !== "lobby") {
            socket.emit("server:error", {
              message: "La partida ya ha comenzado",
              code: "GAME_ALREADY_STARTED",
            });
            return;
          }

          // Añadir jugador a la sala
          const result = roomManager.addPlayerToRoom(
            data.roomCode,
            data.playerName,
            socket.id
          );
          if (!result) {
            socket.emit("server:error", {
              message: "No se pudo unir a la sala",
              code: "JOIN_FAILED",
            });
            return;
          }

          const { room: updatedRoom, player } = result;

          // Unir socket a la sala
          socket.join(updatedRoom.id);

          // Mapear socket a la sala
          playerSockets.set(socket.id, {
            roomId: updatedRoom.id,
            playerId: player.id,
          });

          // Notificar a todos en la sala
          io.to(updatedRoom.id).emit("server:player_joined", {
            player,
            room: updatedRoom,
          });

          // Informar al jugador que se acaba de unir sobre su identidad
          console.log(
            `🔑 Enviando server:you_are al jugador ${player.name} (${player.id}), isHost: ${player.isHost}`
          );
          socket.emit("server:you_are", {
            playerId: player.id,
            isHost: player.isHost,
            roomCode: updatedRoom.code,
          });

          console.log(
            `👤 Jugador ${data.playerName} se unió a sala ${data.roomCode}`
          );
        } catch (error) {
          console.error("Error uniéndose a sala:", error);
          socket.emit("server:error", {
            message: "Error interno del servidor",
            code: "INTERNAL_ERROR",
          });
        }
      }
    );

    // Evento: Host actualiza configuración
    socket.on(
      "host:update_config",
      async (
        data: Partial<{
          totalPlayers: number;
          undercoverCount: number;
          mrWhiteCount: number;
          citizenCount: number;
          timers?: { clues: number; voting: number; tiebreak: number };
          options?: {
            showVoteCounts: boolean;
            revealAtEnd: boolean;
            showWordsAtEnd: boolean;
            allowSpectators: boolean;
          };
        }>
      ) => {
        try {
          const playerInfo = playerSockets.get(socket.id);
          if (!playerInfo) {
            socket.emit("server:error", {
              message: "No estás en una sala",
              code: "NOT_IN_ROOM",
            });
            return;
          }

          const room = roomManager.getRoomById(playerInfo.roomId);
          if (!room) {
            socket.emit("server:error", {
              message: "Sala no encontrada",
              code: "ROOM_NOT_FOUND",
            });
            return;
          }

          // Verificar que sea el host
          const player = room.gameState.players.find(
            (p) => p.id === playerInfo.playerId
          );
          if (!player || !player.isHost) {
            socket.emit("server:error", {
              message: "Solo el host puede cambiar la configuración",
              code: "NOT_HOST",
            });
            return;
          }

          // Validar configuración solo si se proporcionan los campos requeridos
          if (
            data.totalPlayers ||
            data.undercoverCount ||
            data.mrWhiteCount ||
            data.citizenCount
          ) {
            const validation = validateGameConfig({
              totalPlayers: data.totalPlayers || 0,
              undercoverCount: data.undercoverCount || 0,
              mrWhiteCount: data.mrWhiteCount || 0,
              citizenCount: data.citizenCount || 0,
            });
            if (!validation.isValid) {
              socket.emit("server:error", {
                message: validation.errors.join(", "),
                code: "INVALID_CONFIG",
              });
              return;
            }
          }

          // Actualizar configuración
          const success = roomManager.updateRoomConfig(playerInfo.roomId, data);
          if (!success) {
            socket.emit("server:error", {
              message: "No se pudo actualizar la configuración",
              code: "UPDATE_FAILED",
            });
            return;
          }

          // Notificar a todos en la sala
          const updatedRoom = roomManager.getRoomById(playerInfo.roomId);
          if (updatedRoom) {
            io.to(playerInfo.roomId).emit("server:config_updated", {
              config: updatedRoom.gameState.config,
            });
          }

          console.log(`⚙️ Configuración actualizada en sala ${room.code}`);
        } catch (error) {
          console.error("Error actualizando configuración:", error);
          socket.emit("server:error", {
            message: "Error interno del servidor",
            code: "INTERNAL_ERROR",
          });
        }
      }
    );

    // Evento: Host inicia el juego
    socket.on("host:start_game", async () => {
      try {
        const playerInfo = playerSockets.get(socket.id);
        if (!playerInfo) {
          socket.emit("server:error", {
            message: "No estás en una sala",
            code: "NOT_IN_ROOM",
          });
          return;
        }

        const room = roomManager.getRoomById(playerInfo.roomId);
        if (!room) {
          socket.emit("server:error", {
            message: "Sala no encontrada",
            code: "ROOM_NOT_FOUND",
          });
          return;
        }

        // Verificar que sea el host
        const player = room.gameState.players.find(
          (p) => p.id === playerInfo.playerId
        );
        if (!player || !player.isHost) {
          socket.emit("server:error", {
            message: "Solo el host puede iniciar el juego",
            code: "NOT_HOST",
          });
          return;
        }

        // Iniciar juego
        const success = roomManager.startGame(playerInfo.roomId);
        if (!success) {
          socket.emit("server:error", {
            message: "No se pudo iniciar el juego",
            code: "START_FAILED",
          });
          return;
        }

        // Obtener sala actualizada
        const updatedRoom = roomManager.getRoomById(playerInfo.roomId);
        if (updatedRoom) {
          // Notificar a todos que el juego ha comenzado
          io.to(playerInfo.roomId).emit("server:game_started", {
            gameState: updatedRoom.gameState,
          });

          // Enviar palabras a cada jugador de forma privada
          updatedRoom.gameState.players.forEach((player) => {
            const playerSocket = io.sockets.sockets.get(player.socketId);
            if (playerSocket) {
              if (player.role === "mrWhite") {
                playerSocket.emit("server:word_assigned", {
                  role: player.role,
                });
              } else {
                playerSocket.emit("server:word_assigned", {
                  role: player.role,
                  word: player.word,
                });
              }
            }
          });
        }

        console.log(`🎮 Juego iniciado en sala ${room.code}`);
      } catch (error) {
        console.error("Error iniciando juego:", error);
        socket.emit("server:error", {
          message: "Error interno del servidor",
          code: "INTERNAL_ERROR",
        });
      }
    });

    // Evento: Jugador confirma que ha visto su palabra
    socket.on("player:ack_word_seen", async () => {
      try {
        const playerInfo = playerSockets.get(socket.id);
        if (!playerInfo) {
          socket.emit("server:error", {
            message: "No estás en una sala",
            code: "NOT_IN_ROOM",
          });
          return;
        }

        // Marcar palabra como vista
        const success = roomManager.markWordSeen(
          playerInfo.roomId,
          playerInfo.playerId
        );
        if (!success) {
          socket.emit("server:error", {
            message: "No se pudo marcar la palabra como vista",
            code: "MARK_FAILED",
          });
          return;
        }

        // Obtener sala actualizada
        const room = roomManager.getRoomById(playerInfo.roomId);
        console.log(
          `🔍 Debug: Estado del juego - gameStatus: ${room?.gameState.gameStatus}, currentPhase: ${room?.gameState.currentPhase}`
        );

        if (room && room.gameState.gameStatus === "clues") {
          console.log(
            `🎯 Condición cumplida: gameStatus === "clues", enviando server:round_started`
          );
          // Si todos han visto su palabra, notificar que comienza la fase de pistas
          const players = room.gameState.players;

          // Separar jugadores por rol: Mr. White va al final
          const nonMrWhitePlayers = players.filter((p) => p.role !== "mrWhite");
          const mrWhitePlayers = players.filter((p) => p.role === "mrWhite");

          // Orden aleatorio para ciudadanos y undercovers (van primero)
          const shuffledNonMrWhite = [...nonMrWhitePlayers].sort(
            () => Math.random() - 0.5
          );

          // Orden aleatorio para Mr. White (van después)
          const shuffledMrWhite = [...mrWhitePlayers].sort(
            () => Math.random() - 0.5
          );

          // Combinar: primero los no-Mr.White, luego Mr. White
          const allPlayersInOrder = [...shuffledNonMrWhite, ...shuffledMrWhite];

          const playerOrder = allPlayersInOrder.map((player, index) => ({
            playerId: player.id,
            playerName: player.name,
            order: index + 1,
            role: player.role,
          }));

          // Asignar orden a los jugadores en la sala
          allPlayersInOrder.forEach((player, index) => {
            player.order = index + 1;
          });

          // Inicializar turno actual
          room.gameState.currentTurn = 1;

          io.to(playerInfo.roomId).emit("server:round_started", {
            round: room.gameState.currentRound,
            phase: room.gameState.currentPhase,
            playerOrder: playerOrder,
          });
          console.log(
            `📡 Evento server:round_started enviado a sala ${room.code} con ${playerOrder.length} jugadores`
          );
        } else {
          console.log(
            `❌ Condición NO cumplida: room existe: ${!!room}, gameStatus: ${
              room?.gameState.gameStatus
            }`
          );
        }

        console.log(
          `👁️ Jugador confirmó haber visto su palabra en sala ${room?.code}`
        );
      } catch (error) {
        console.error("Error confirmando palabra vista:", error);
        socket.emit("server:error", {
          message: "Error interno del servidor",
          code: "INTERNAL_ERROR",
        });
      }
    });

    // Evento: Jugador pasa al siguiente turno
    socket.on("player:next_turn", async () => {
      try {
        const playerInfo = playerSockets.get(socket.id);
        if (!playerInfo) {
          socket.emit("server:error", {
            message: "No estás en una sala",
            code: "NOT_IN_ROOM",
          });
          return;
        }

        const room = roomManager.getRoomById(playerInfo.roomId);
        if (!room) {
          socket.emit("server:error", {
            message: "Sala no encontrada",
            code: "ROOM_NOT_FOUND",
          });
          return;
        }

        // Verificar que el jugador esté en turno
        const currentPlayer = room.gameState.players.find(
          (p) => p.id === playerInfo.playerId
        );
        if (!currentPlayer) {
          socket.emit("server:error", {
            message: "Jugador no encontrado",
            code: "PLAYER_NOT_FOUND",
          });
          return;
        }

        // Obtener el turno actual del estado de la sala
        const currentTurn = room.gameState.currentTurn || 1;
        const totalPlayers = room.gameState.players.length;
        const isLastTurn = currentTurn >= totalPlayers;

        if (isLastTurn) {
          // Pasar a la siguiente fase (votación)
          room.gameState.gameStatus = "voting";
          room.gameState.currentPhase = "voting";

          io.to(playerInfo.roomId).emit("server:phase_changed", {
            newPhase: "voting",
            message: "Fase de pistas completada, comenzando votación",
          });

          console.log(`🗳️ Fase cambiada a votación en sala ${room.code}`);
        } else {
          // Pasar al siguiente turno
          room.gameState.currentTurn = currentTurn + 1;

          io.to(playerInfo.roomId).emit("server:turn_changed", {
            newTurn: room.gameState.currentTurn,
            totalTurns: totalPlayers,
            currentPlayer: room.gameState.players.find(
              (p) => p.order === room.gameState.currentTurn
            ),
          });

          console.log(
            `🔄 Turno cambiado a ${room.gameState.currentTurn} en sala ${room.code}`
          );
        }
      } catch (error) {
        console.error("Error cambiando turno:", error);
        socket.emit("server:error", {
          message: "Error interno del servidor",
          code: "INTERNAL_ERROR",
        });
      }
    });

    // Evento: Jugador solicita lista de jugadores
    socket.on("player:request_players", async (data: { roomCode: string }) => {
      try {
        const room = roomManager.getRoomByCode(data.roomCode);
        if (!room) {
          socket.emit("server:error", {
            message: "Sala no encontrada",
            code: "ROOM_NOT_FOUND",
          });
          return;
        }

        // Buscar el jugador que solicita la lista
        const playerInfo = playerSockets.get(socket.id);
        if (playerInfo) {
          const player = room.gameState.players.find(
            (p) => p.id === playerInfo.playerId
          );
          if (player) {
            // Enviar identidad del jugador
            console.log(
              `🔑 Enviando server:you_are a ${player.name} (${player.id}), isHost: ${player.isHost}`
            );
            socket.emit("server:you_are", {
              playerId: player.id,
              isHost: player.isHost,
              roomCode: room.code,
            });
          }
        }

        // Enviar lista de jugadores
        socket.emit("server:players_list", {
          players: room.gameState.players.map((p) => ({
            id: p.id,
            name: p.name,
            isHost: p.isHost,
            isConnected: p.isConnected,
          })),
        });

        console.log(`📋 Lista de jugadores enviada a sala ${data.roomCode}`);
      } catch (error) {
        console.error("Error enviando lista de jugadores:", error);
        socket.emit("server:error", {
          message: "Error interno del servidor",
          code: "INTERNAL_ERROR",
        });
      }
    });

    // Evento: Jugador solicita que se le reenvíe su palabra/rol
    socket.on("player:request_word", () => {
      try {
        const playerInfo = playerSockets.get(socket.id);
        if (!playerInfo) {
          socket.emit("server:error", {
            message: "No estás en una sala",
            code: "NOT_IN_ROOM",
          });
          return;
        }
        const room = roomManager.getRoomById(playerInfo.roomId);
        if (!room) {
          socket.emit("server:error", {
            message: "Sala no encontrada",
            code: "ROOM_NOT_FOUND",
          });
          return;
        }
        const player = room.gameState.players.find(
          (p) => p.id === playerInfo.playerId
        );
        if (!player) {
          socket.emit("server:error", {
            message: "Jugador no encontrado",
            code: "PLAYER_NOT_FOUND",
          });
          return;
        }
        if (player.role === "mrWhite") {
          socket.emit("server:word_assigned", { role: player.role });
        } else {
          socket.emit("server:word_assigned", {
            role: player.role,
            word: player.word,
          });
        }
      } catch (error) {
        console.error("Error reenviando palabra:", error);
        socket.emit("server:error", {
          message: "Error interno del servidor",
          code: "INTERNAL_ERROR",
        });
      }
    });

    // Evento: Jugador solicita información de la ronda actual
    socket.on("player:request_round_info", async () => {
      try {
        const playerInfo = playerSockets.get(socket.id);
        if (!playerInfo) {
          socket.emit("server:error", {
            message: "No estás en una sala",
            code: "NOT_IN_ROOM",
          });
          return;
        }

        const room = roomManager.getRoomById(playerInfo.roomId);
        if (!room) {
          socket.emit("server:error", {
            message: "Sala no encontrada",
            code: "ROOM_NOT_FOUND",
          });
          return;
        }

        // Si el juego está en fase de pistas, enviar el orden
        if (room.gameState.gameStatus === "clues") {
          // Primero, enviar la identidad del jugador
          const currentPlayer = room.gameState.players.find(
            (p) => p.id === playerInfo.playerId
          );
          if (currentPlayer) {
            socket.emit("server:you_are", {
              playerId: currentPlayer.id,
              isHost: currentPlayer.isHost,
              roomCode: room.code,
            });
            console.log(
              `🔑 Re-enviando server:you_are a ${currentPlayer.name} (${currentPlayer.id})`
            );
          }

          // Verificar si ya existe un orden de jugadores
          if (room.gameState.players.some((p) => p.order !== undefined)) {
            // Usar el orden existente
            const playerOrder = room.gameState.players
              .filter((p) => p.order !== undefined)
              .sort((a, b) => (a.order || 0) - (b.order || 0))
              .map((player) => ({
                playerId: player.id,
                playerName: player.name,
                order: player.order!,
                role: player.role,
              }));

            socket.emit("server:round_started", {
              round: room.gameState.currentRound,
              phase: room.gameState.currentPhase,
              playerOrder: playerOrder,
            });

            console.log(
              `📡 Round info enviado a ${playerInfo.playerId} para sala ${room.code} (orden existente)`
            );
          } else {
            // Si no hay orden, generar uno nuevo (esto no debería pasar)
            console.log(
              `⚠️ No hay orden de jugadores en sala ${room.code}, generando nuevo`
            );

            const players = room.gameState.players;

            // Separar jugadores por rol: Mr. White va al final
            const nonMrWhitePlayers = players.filter(
              (p) => p.role !== "mrWhite"
            );
            const mrWhitePlayers = players.filter((p) => p.role === "mrWhite");

            // Orden aleatorio para ciudadanos y undercovers (van primero)
            const shuffledNonMrWhite = [...nonMrWhitePlayers].sort(
              () => Math.random() - 0.5
            );

            // Orden aleatorio para Mr. White (van después)
            const shuffledMrWhite = [...mrWhitePlayers].sort(
              () => Math.random() - 0.5
            );

            // Combinar: primero los no-Mr.White, luego Mr. White
            const allPlayersInOrder = [
              ...shuffledNonMrWhite,
              ...shuffledMrWhite,
            ];

            const playerOrder = allPlayersInOrder.map((player, index) => ({
              playerId: player.id,
              playerName: player.name,
              order: index + 1,
              role: player.role,
            }));

            // Asignar orden a los jugadores en la sala
            allPlayersInOrder.forEach((player, index) => {
              player.order = index + 1;
            });

            // Inicializar turno actual
            room.gameState.currentTurn = 1;

            // Enviar identidad del jugador antes del round_started
            const currentPlayer = room.gameState.players.find(
              (p) => p.id === playerInfo.playerId
            );
            if (currentPlayer) {
              socket.emit("server:you_are", {
                playerId: currentPlayer.id,
                isHost: currentPlayer.isHost,
                roomCode: room.code,
              });
              console.log(
                `🔑 Re-enviando server:you_are a ${currentPlayer.name} (${currentPlayer.id})`
              );
            }

            socket.emit("server:round_started", {
              round: room.gameState.currentRound,
              phase: room.gameState.currentPhase,
              playerOrder: playerOrder,
            });

            console.log(
              `📡 Round info generado y enviado a ${playerInfo.playerId} para sala ${room.code}`
            );
          }
        } else {
          console.log(
            `📡 Sala ${room.code} no está en fase de pistas (status: ${room.gameState.gameStatus})`
          );
        }
      } catch (error) {
        console.error("Error enviando info de ronda:", error);
        socket.emit("server:error", {
          message: "Error interno del servidor",
          code: "INTERNAL_ERROR",
        });
      }
    });

    // Evento: Jugador vota por otro jugador
    socket.on(
      "player:vote",
      async (data: { targetId: string; targetName: string }) => {
        try {
          const playerInfo = playerSockets.get(socket.id);
          if (!playerInfo) {
            socket.emit("server:error", {
              message: "No estás en una sala",
              code: "NOT_IN_ROOM",
            });
            return;
          }

          const room = roomManager.getRoomById(playerInfo.roomId);
          if (!room) {
            socket.emit("server:error", {
              message: "Sala no encontrada",
              code: "ROOM_NOT_FOUND",
            });
            return;
          }

          // Verificar que el juego esté en fase de votación
          if (room.gameState.gameStatus !== "voting") {
            socket.emit("server:error", {
              message: "No estás en fase de votación",
              code: "NOT_VOTING_PHASE",
            });
            return;
          }

          // Verificar que el jugador esté vivo
          const voter = room.gameState.players.find(
            (p) => p.id === playerInfo.playerId
          );
          if (!voter || !voter.isAlive) {
            socket.emit("server:error", {
              message: "No puedes votar si estás eliminado",
              code: "PLAYER_ELIMINATED",
            });
            return;
          }

          // Verificar que el objetivo esté vivo
          const target = room.gameState.players.find(
            (p) => p.id === data.targetId
          );
          if (!target || !target.isAlive) {
            socket.emit("server:error", {
              message: "No puedes votar por un jugador eliminado",
              code: "TARGET_ELIMINATED",
            });
            return;
          }

          // Verificar que no se vote por sí mismo
          if (voter.id === target.id) {
            socket.emit("server:error", {
              message: "No puedes votarte a ti mismo",
              code: "SELF_VOTE",
            });
            return;
          }

          // Registrar el voto
          if (!room.gameState.votes) {
            room.gameState.votes = [];
          }

          // Remover voto anterior del mismo jugador si existe
          room.gameState.votes = room.gameState.votes.filter(
            (v) => v.voterId !== voter.id
          );

          // Agregar nuevo voto
          const vote = {
            voterId: voter.id,
            voterName: voter.name,
            targetId: target.id,
            targetName: target.name,
          };
          room.gameState.votes.push(vote);

          console.log(
            `🗳️ Voto registrado: ${voter.name} votó por ${target.name} en sala ${room.code}`
          );

          // Notificar a todos los jugadores sobre el voto
          io.to(playerInfo.roomId).emit("server:vote_received", vote);

          // Verificar si todos han votado
          const alivePlayers = room.gameState.players.filter((p) => p.isAlive);
          console.log(
            `🗳️ Votos actuales: ${room.gameState.votes.length}/${alivePlayers.length} en sala ${room.code}`
          );
          console.log(
            `👥 Jugadores vivos: ${alivePlayers.map((p) => p.name).join(", ")}`
          );

          if (room.gameState.votes.length >= alivePlayers.length) {
            // Todos han votado, procesar resultado
            console.log(
              `✅ Todos han votado en sala ${room.code}, procesando resultado...`
            );
            processVotingResult(room, io);
          }
        } catch (error) {
          console.error("Error procesando voto:", error);
          socket.emit("server:error", {
            message: "Error interno del servidor",
            code: "INTERNAL_ERROR",
          });
        }
      }
    );

    // Evento: Host fuerza fin de votación
    socket.on("host:force_voting_complete", async () => {
      try {
        const playerInfo = playerSockets.get(socket.id);
        if (!playerInfo) {
          socket.emit("server:error", {
            message: "No estás en una sala",
            code: "NOT_IN_ROOM",
          });
          return;
        }

        const room = roomManager.getRoomById(playerInfo.roomId);
        if (!room) {
          socket.emit("server:error", {
            message: "Sala no encontrada",
            code: "ROOM_NOT_FOUND",
          });
          return;
        }

        // Verificar que sea el host
        const player = room.gameState.players.find(
          (p) => p.id === playerInfo.playerId
        );
        if (!player || !player.isHost) {
          socket.emit("server:error", {
            message: "Solo el host puede forzar el fin de la votación",
            code: "NOT_HOST",
          });
          return;
        }

        // Verificar que el juego esté en fase de votación
        if (room.gameState.gameStatus !== "voting") {
          socket.emit("server:error", {
            message: "No estás en fase de votación",
            code: "NOT_VOTING_PHASE",
          });
          return;
        }

        console.log(`🚀 Host forzando fin de votación en sala ${room.code}`);
        processVotingResult(room, io);
      } catch (error) {
        console.error("Error forzando fin de votación:", error);
        socket.emit("server:error", {
          message: "Error interno del servidor",
          code: "INTERNAL_ERROR",
        });
      }
    });

    // Evento: Host inicia nueva ronda
    socket.on("host:start_new_round", async () => {
      try {
        const playerInfo = playerSockets.get(socket.id);
        if (!playerInfo) {
          socket.emit("server:error", {
            message: "No estás en una sala",
            code: "NOT_IN_ROOM",
          });
          return;
        }

        const room = roomManager.getRoomById(playerInfo.roomId);
        if (!room) {
          socket.emit("server:error", {
            message: "Sala no encontrada",
            code: "ROOM_NOT_FOUND",
          });
          return;
        }

        // Verificar que sea el host
        const player = room.gameState.players.find(
          (p) => p.id === playerInfo.playerId
        );
        if (!player || !player.isHost) {
          socket.emit("server:error", {
            message: "Solo el host puede iniciar una nueva ronda",
            code: "NOT_HOST",
          });
          return;
        }

        // Verificar que el juego esté en fase de eliminación o empate
        if (
          room.gameState.gameStatus !== "elimination" &&
          room.gameState.gameStatus !== "tiebreak"
        ) {
          socket.emit("server:error", {
            message: "No puedes iniciar nueva ronda en esta fase",
            code: "INVALID_PHASE",
          });
          return;
        }

        console.log(`🔄 Host iniciando nueva ronda en sala ${room.code}`);
        startNewRound(room, io);
      } catch (error) {
        console.error("Error iniciando nueva ronda:", error);
        socket.emit("server:error", {
          message: "Error interno del servidor",
          code: "INTERNAL_ERROR",
        });
      }
    });

    // Evento: Jugador solicita información de votación
    socket.on("player:request_voting_info", async () => {
      try {
        const playerInfo = playerSockets.get(socket.id);
        if (!playerInfo) {
          socket.emit("server:error", {
            message: "No estás en una sala",
            code: "NOT_IN_ROOM",
          });
          return;
        }

        const room = roomManager.getRoomById(playerInfo.roomId);
        if (!room) {
          socket.emit("server:error", {
            message: "Sala no encontrada",
            code: "ROOM_NOT_FOUND",
          });
          return;
        }

        // Si el juego está en fase de votación, enviar información
        if (room.gameState.gameStatus === "voting") {
          // Primero, enviar la identidad del jugador
          const currentPlayer = room.gameState.players.find(
            (p) => p.id === playerInfo.playerId
          );
          if (currentPlayer) {
            socket.emit("server:you_are", {
              playerId: currentPlayer.id,
              isHost: currentPlayer.isHost,
              roomCode: room.code,
            });
            console.log(
              `🔑 Re-enviando server:you_are a ${currentPlayer.name} (${currentPlayer.id})`
            );
          }

          // Enviar información de la votación (solo jugadores vivos)
          socket.emit("server:voting_started", {
            players: room.gameState.players.filter((p: any) => p.isAlive),
            votes: room.gameState.votes || [],
          });

          console.log(
            `🗳️ Info de votación enviada a ${playerInfo.playerId} para sala ${room.code}`
          );
        } else {
          console.log(
            `🗳️ Sala ${room.code} no está en fase de votación (status: ${room.gameState.gameStatus})`
          );
        }
      } catch (error) {
        console.error("Error enviando info de votación:", error);
        socket.emit("server:error", {
          message: "Error interno del servidor",
          code: "INTERNAL_ERROR",
        });
      }
    });

    // Evento: Jugador solicita información de eliminación
    socket.on("player:request_elimination_info", async () => {
      try {
        const playerInfo = playerSockets.get(socket.id);
        if (!playerInfo) {
          socket.emit("server:error", {
            message: "No estás en una sala",
            code: "NOT_IN_ROOM",
          });
          return;
        }

        const room = roomManager.getRoomById(playerInfo.roomId);
        if (!room) {
          socket.emit("server:error", {
            message: "Sala no encontrada",
            code: "ROOM_NOT_FOUND",
          });
          return;
        }

        console.log(`💀 Solicitud de info de eliminación de ${playerInfo.playerId} en sala ${room.code} (status: ${room.gameState.gameStatus})`);

        // Si el juego está en fase de eliminación, enviar información
        if (room.gameState.gameStatus === "elimination") {
          // Primero, enviar la identidad del jugador
          const currentPlayer = room.gameState.players.find(
            (p) => p.id === playerInfo.playerId
          );
          if (currentPlayer) {
            socket.emit("server:you_are", {
              playerId: currentPlayer.id,
              isHost: currentPlayer.isHost,
              roomCode: room.code,
            });
          }

          // Enviar resultado de eliminación
          const eliminationData = {
            eliminatedPlayer: room.gameState.lastEliminatedPlayer,
            remainingPlayers: room.gameState.players,
            isGameOver: room.gameState.gameStatus === "gameOver",
            winner: room.gameState.winner,
            reason: room.gameState.gameOverReason
          };

          socket.emit("server:elimination_result", eliminationData);

          console.log(
            `💀 Info de eliminación enviada a ${playerInfo.playerId} para sala ${room.code}:`,
            eliminationData
          );
        } else if (room.gameState.gameStatus === "gameOver") {
          // Si el juego ya terminó, enviar información de fin de juego
          console.log(`🏆 Juego ya terminado, enviando info de fin de juego a ${playerInfo.playerId}`);
          
          const currentPlayer = room.gameState.players.find(
            (p) => p.id === playerInfo.playerId
          );
          if (currentPlayer) {
            socket.emit("server:you_are", {
              playerId: currentPlayer.id,
              isHost: currentPlayer.isHost,
              roomCode: room.code,
            });
          }

          socket.emit("server:game_over", {
            gameResult: {
              winner: room.gameState.winner,
              reason: room.gameState.gameOverReason,
              finalPlayers: room.gameState.players,
              selectedWordPair: room.gameState.selectedWordPair,
              gameDuration: room.gameState.gameDuration || 0,
              roundsPlayed: room.gameState.currentRound || 1,
            },
          });
        } else {
          console.log(
            `💀 Sala ${room.code} no está en fase de eliminación ni terminada (status: ${room.gameState.gameStatus})`
          );
        }
      } catch (error) {
        console.error("Error enviando info de eliminación:", error);
        socket.emit("server:error", {
          message: "Error interno del servidor",
          code: "INTERNAL_ERROR",
        });
      }
    });

    // Evento: Jugador solicita información de fin de juego
    socket.on("player:request_game_over_info", async () => {
      try {
        const playerInfo = playerSockets.get(socket.id);
        if (!playerInfo) {
          socket.emit("server:error", {
            message: "No estás en una sala",
            code: "NOT_IN_ROOM",
          });
          return;
        }

        const room = roomManager.getRoomById(playerInfo.roomId);
        if (!room) {
          socket.emit("server:error", {
            message: "Sala no encontrada",
            code: "ROOM_NOT_FOUND",
          });
          return;
        }

        // Si el juego está terminado, enviar información
        if (room.gameState.gameStatus === "gameOver") {
          // Primero, enviar la identidad del jugador
          const currentPlayer = room.gameState.players.find(
            (p) => p.id === playerInfo.playerId
          );
          if (currentPlayer) {
            socket.emit("server:you_are", {
              playerId: currentPlayer.id,
              isHost: currentPlayer.isHost,
              roomCode: room.code,
            });
          }

          // Enviar resultado del juego
          socket.emit("server:game_over", {
            gameResult: {
              winner: room.gameState.winner,
              reason: room.gameState.gameOverReason || "El juego ha terminado",
              finalPlayers: room.gameState.players,
              selectedWordPair: room.gameState.selectedWordPair,
              gameDuration: room.gameState.gameDuration || 0,
              roundsPlayed: room.gameState.currentRound || 1,
            },
          });

          console.log(
            `🏆 Info de fin de juego enviada a ${playerInfo.playerId} para sala ${room.code}`
          );
        } else {
          console.log(
            `🏆 Sala ${room.code} no está terminada (status: ${room.gameState.gameStatus})`
          );
        }
      } catch (error) {
        console.error("Error enviando info de fin de juego:", error);
        socket.emit("server:error", {
          message: "Error interno del servidor",
          code: "INTERNAL_ERROR",
        });
      }
    });

    // Evento: Desconexión del socket
    socket.on("disconnect", () => {
      console.log(`🔌 Socket desconectado: ${socket.id}`);

      const playerInfo = playerSockets.get(socket.id);
      if (playerInfo) {
        // Marcar jugador como desconectado
        const room = roomManager.getRoomById(playerInfo.roomId);
        if (room) {
          const player = room.gameState.players.find(
            (p) => p.id === playerInfo.playerId
          );
          if (player) {
            player.isConnected = false;
            player.lastSeen = new Date();

            // Notificar a otros jugadores
            io.to(playerInfo.roomId).emit("server:player_left", {
              playerId: playerInfo.playerId,
              room,
            });
          }
        }

        // Limpiar mapeo
        playerSockets.delete(socket.id);
      }
    });

    // Evento: Error del socket
    socket.on("error", (error) => {
      console.error(`❌ Error en socket ${socket.id}:`, error);
    });
  });

  // Limpiar salas inactivas cada hora
  setInterval(() => {
    roomManager.cleanupInactiveRooms();
  }, 60 * 60 * 1000);

  console.log("✅ Manejadores de Socket.io configurados correctamente");
}

// Función para procesar el resultado de la votación
function processVotingResult(room: any, io: any) {
  try {
    console.log(`🗳️ Procesando resultado de votación en sala ${room.code}`);

    if (!room.gameState.votes || room.gameState.votes.length === 0) {
      console.log(`⚠️ No hay votos para procesar en sala ${room.code}`);
      return;
    }

    // Contar votos por jugador
    const voteCounts: { [key: string]: number } = {};
    room.gameState.players.forEach((player: any) => {
      if (player.isAlive) {
        voteCounts[player.id] = 0;
      }
    });

    room.gameState.votes.forEach((vote: any) => {
      const targetId = vote.targetId;
      if (
        targetId &&
        typeof targetId === "string" &&
        voteCounts[targetId] !== undefined
      ) {
        voteCounts[targetId]++;
      }
    });

    console.log(
      `📊 Votos recibidos: ${room.gameState.votes
        .map((v: any) => `${v.voterName}->${v.targetName}`)
        .join(", ")}`
    );
    console.log(`🎯 Conteo de votos final:`, voteCounts);

    // Encontrar jugador con más votos
    const maxVotes = Math.max(...Object.values(voteCounts));
    const playersWithMaxVotes = room.gameState.players.filter(
      (p: any) => p.isAlive && voteCounts[p.id] === maxVotes
    );

    if (playersWithMaxVotes.length === 1) {
      // Un solo jugador con más votos - ELIMINAR
      const eliminatedPlayer = playersWithMaxVotes[0];
      eliminatePlayer(room, eliminatedPlayer, io);
    } else if (playersWithMaxVotes.length > 1 && maxVotes > 0) {
      // EMPATE - iniciar votación de desempate
      console.log(
        `🤝 Empate detectado en sala ${room.code} entre ${playersWithMaxVotes
          .map((p: any) => p.name)
          .join(", ")}`
      );

      room.gameState.gameStatus = "tiebreak";
      room.gameState.currentPhase = "tiebreak";
      room.gameState.tiedPlayers = playersWithMaxVotes;
      room.gameState.votes = []; // Limpiar votos para el desempate

      // Notificar empate
      io.to(room.id).emit("server:tiebreak_started", {
        tiedPlayers: playersWithMaxVotes,
        message:
          "¡Empate detectado! Voten nuevamente solo entre los jugadores empatados",
      });
    } else {
      console.log(
        `⚠️ No se pudo determinar jugador eliminado en sala ${room.code}`
      );
    }
  } catch (error) {
    console.error("Error procesando resultado de votación:", error);
  }
}

// Función para eliminar jugador
function eliminatePlayer(room: any, eliminatedPlayer: any, io: any) {
  try {
    // Eliminar jugador
    eliminatedPlayer.isAlive = false;
    room.gameState.lastEliminatedPlayer = eliminatedPlayer;

    console.log(
      `💀 Jugador eliminado en sala ${room.code}: ${eliminatedPlayer.name} (${eliminatedPlayer.role})`
    );

    // Verificar condiciones de victoria
    const alivePlayers = room.gameState.players.filter((p: any) => p.isAlive);
    const aliveUndercovers = alivePlayers.filter(
      (p: any) => p.role === "undercover"
    );
    const aliveCitizens = alivePlayers.filter((p: any) => p.role === "citizen");
    const aliveMrWhite = alivePlayers.filter((p: any) => p.role === "mrWhite");

    let winner: string | null = null;
    let gameOverReason = "";

    // Ciudadanos ganan si no quedan undercovers
    if (aliveUndercovers.length === 0) {
      winner = "citizens";
      gameOverReason = "Los ciudadanos han eliminado a todos los undercover";
    }
    // Undercover ganan si son iguales en número a los ciudadanos
    else if (aliveUndercovers.length === aliveCitizens.length) {
      winner = "undercover";
      gameOverReason =
        "Los undercover han logrado igualar en número a los ciudadanos";
    }
    // Mr. White gana si es el último sobreviviente
    else if (alivePlayers.length === 1 && aliveMrWhite.length === 1) {
      winner = "mrWhite";
      gameOverReason = "Mr. White es el último sobreviviente";
    }

    if (winner) {
      // Juego terminado - primero mostrar eliminación, luego fin del juego
      room.gameState.gameStatus = "elimination";
      room.gameState.currentPhase = "elimination";

      console.log(
        `🏆 Juego terminado en sala ${room.code}. Ganador: ${winner}`
      );

      // SIEMPRE notificar resultado de eliminación primero (para que se muestre la pantalla)
      io.to(room.id).emit("server:elimination_result", {
        eliminatedPlayer: eliminatedPlayer,
        remainingPlayers: room.gameState.players,
        isGameOver: true,
        winner: winner,
        reason: gameOverReason
      });

      console.log(`💀 Evento server:elimination_result enviado a sala ${room.code} (juego terminado)`);

      // Después de 3 segundos, cambiar a gameOver y enviar evento
      setTimeout(() => {
        room.gameState.gameStatus = "gameOver";
        room.gameState.currentPhase = "gameOver";
        room.gameState.winner = winner;
        room.gameState.gameOverReason = gameOverReason;
        room.gameState.endedAt = new Date();

        if (room.gameState.startedAt && room.gameState.endedAt) {
          room.gameState.gameDuration = Math.floor(
            (room.gameState.endedAt.getTime() -
              room.gameState.startedAt.getTime()) /
              1000
          );
        }

        // Notificar fin del juego
        io.to(room.id).emit("server:game_over", {
          gameResult: {
            winner: winner,
            reason: gameOverReason,
            finalPlayers: room.gameState.players,
            selectedWordPair: room.gameState.selectedWordPair,
            gameDuration: room.gameState.gameDuration || 0,
            roundsPlayed: room.gameState.currentRound || 1,
          },
        });

        console.log(`🏆 Evento server:game_over enviado a sala ${room.code}`);
      }, 3000);
    } else {
      // Continuar juego - pasar a fase de eliminación
      room.gameState.gameStatus = "elimination";
      room.gameState.currentPhase = "elimination";

      console.log(
        `💀 Continuando juego en sala ${room.code} después de eliminar a ${eliminatedPlayer.name}`
      );

      // Notificar resultado de eliminación
      io.to(room.id).emit("server:elimination_result", {
        eliminatedPlayer: eliminatedPlayer,
        remainingPlayers: room.gameState.players,
        isGameOver: false
      });

      // Después de 5 segundos, volver a votación (no nueva ronda automática)
      setTimeout(() => {
        if (room.gameState.gameStatus === "elimination") {
          continueVoting(room, io);
        }
      }, 5000);
    }
  } catch (error) {
    console.error("Error eliminando jugador:", error);
  }
}

// Función para continuar votación después de eliminación
function continueVoting(room: any, io: any) {
  try {
    console.log(`🗳️ Continuando votación en sala ${room.code}`);

    // Limpiar votos de la ronda anterior
    room.gameState.votes = [];
    room.gameState.lastEliminatedPlayer = undefined;

    // Cambiar a fase de votación
    room.gameState.gameStatus = "voting";
    room.gameState.currentPhase = "voting";

    console.log(`🎯 Continuando votación en sala ${room.code}`);

    // Notificar continuación de votación
    io.to(room.id).emit("server:voting_continued", {
      message: "Voten por el siguiente jugador a eliminar",
      alivePlayers: room.gameState.players.filter((p: any) => p.isAlive),
    });
  } catch (error) {
    console.error("Error continuando votación:", error);
  }
}

// Función para iniciar nueva ronda
function startNewRound(room: any, io: any) {
  try {
    console.log(`🔄 Iniciando nueva ronda en sala ${room.code}`);

    // Limpiar votos de la ronda anterior
    room.gameState.votes = [];
    room.gameState.lastEliminatedPlayer = undefined;

    // Incrementar número de ronda
    room.gameState.currentRound = (room.gameState.currentRound || 1) + 1;

    // Generar nuevo orden de jugadores (solo vivos)
    const alivePlayers = room.gameState.players.filter((p: any) => p.isAlive);

    // Separar jugadores por rol: Mr. White va al final
    const nonMrWhitePlayers = alivePlayers.filter(
      (p: any) => p.role !== "mrWhite"
    );
    const mrWhitePlayers = alivePlayers.filter(
      (p: any) => p.role === "mrWhite"
    );

    // Orden aleatorio para ciudadanos y undercovers (van primero)
    const shuffledNonMrWhite = [...nonMrWhitePlayers].sort(
      () => Math.random() - 0.5
    );
    const shuffledMrWhite = [...mrWhitePlayers].sort(() => Math.random() - 0.5);

    // Combinar: primero los no-Mr.White, luego Mr. White
    const allPlayersInOrder = [...shuffledNonMrWhite, ...shuffledMrWhite];

    // Asignar orden a los jugadores
    allPlayersInOrder.forEach((player: any, index: number) => {
      player.order = index + 1;
    });

    // Inicializar turno actual
    room.gameState.currentTurn = 1;

    // Cambiar a fase de pistas
    room.gameState.gameStatus = "clues";
    room.gameState.currentPhase = "clues";

    console.log(`🎯 Nueva ronda iniciada en sala ${room.code}, fase: pistas`);

    // Notificar inicio de nueva ronda
    io.to(room.id).emit("server:round_started", {
      round: room.gameState.currentRound,
      phase: room.gameState.currentPhase,
      playerOrder: allPlayersInOrder.map((player: any) => ({
        playerId: player.id,
        playerName: player.name,
        order: player.order,
        role: player.role,
      })),
    });
  } catch (error) {
    console.error("Error iniciando nueva ronda:", error);
  }
}
