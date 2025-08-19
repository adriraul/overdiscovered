import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import { setupSocketHandlers } from "./socket/socketHandler.js";
import { RoomManager } from "./models/RoomManager.js";

// Configuración de variables de entorno
dotenv.config();

const app = express();
const server = createServer(app);

const allowedOrigin: any =
  process.env.NODE_ENV !== "production"
    ? true
    : process.env.CLIENT_URL || "http://localhost:5173";

const io = new Server(server, {
  cors: {
    origin: allowedOrigin,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);
app.use(express.json());

// Instancia global del gestor de salas
export const roomManager = new RoomManager();

// Configurar manejadores de Socket.io
setupSocketHandlers(io, roomManager);

// Rutas de la API
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    rooms: roomManager.getRoomCount(),
    players: roomManager.getTotalPlayerCount(),
  });
});

app.get("/api/rooms", (req, res) => {
  const publicRooms = roomManager.getPublicRooms();
  res.json(publicRooms);
});

// Manejo de errores
app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error("Error:", err);
    res.status(500).json({
      error: "Internal Server Error",
      message:
        process.env.NODE_ENV === "development"
          ? err.message
          : "Something went wrong",
    });
  }
);

// Puerto del servidor
const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`🚀 Servidor Undercover iniciado en puerto ${PORT}`);
  console.log(`📡 WebSocket disponible en ws://localhost:${PORT}`);
  console.log(`🌐 API disponible en http://localhost:${PORT}`);
  console.log(
    `🎮 Cliente: ${process.env.CLIENT_URL || "http://localhost:5173"}`
  );
});

// Manejo de señales de terminación
process.on("SIGTERM", () => {
  console.log("🛑 Recibida señal SIGTERM, cerrando servidor...");
  server.close(() => {
    console.log("✅ Servidor cerrado correctamente");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("🛑 Recibida señal SIGINT, cerrando servidor...");
  server.close(() => {
    console.log("✅ Servidor cerrado correctamente");
    process.exit(0);
  });
});
