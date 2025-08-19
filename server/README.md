# 🖥️ Servidor Backend - Undercover

Servidor backend para el juego Undercover con WebSockets y multijugador en tiempo real.

## 🚀 Características

- **WebSockets**: Comunicación en tiempo real con Socket.io
- **Sistema de Salas**: Gestión de partidas con códigos únicos
- **Multijugador**: Soporte para 4-20 jugadores por sala
- **TypeScript**: Código completamente tipado
- **Arquitectura Modular**: Separación clara de responsabilidades
- **Validaciones**: Verificación de datos en tiempo real
- **Manejo de Errores**: Sistema robusto de gestión de errores

## 🏗️ Arquitectura

```
server/
├── src/
│   ├── types/          # Definiciones de tipos TypeScript
│   ├── models/         # Lógica de negocio (RoomManager)
│   ├── socket/         # Manejadores de WebSockets
│   ├── utils/          # Utilidades y helpers
│   └── index.ts        # Punto de entrada del servidor
├── package.json        # Dependencias y scripts
├── tsconfig.json       # Configuración de TypeScript
└── .env               # Variables de entorno (crear manualmente)
```

## 📦 Dependencias

### Producción

- **express**: Servidor web
- **socket.io**: WebSockets en tiempo real
- **cors**: Middleware para CORS
- **helmet**: Seguridad HTTP
- **dotenv**: Variables de entorno
- **uuid**: Generación de IDs únicos

### Desarrollo

- **typescript**: Compilador de TypeScript
- **tsx**: Ejecutor de TypeScript en desarrollo
- **@types/\***: Tipos para librerías

## 🚀 Instalación y Ejecución

### 1. Instalar dependencias

```bash
cd server
npm install
```

### 2. Configurar variables de entorno

```bash
# Crear archivo .env con las variables necesarias
# Ver las variables requeridas en la sección de configuración
```

### 3. Ejecutar en desarrollo

```bash
npm run dev
```

### 4. Construir para producción

```bash
npm run build
npm start
```

## 🌐 Endpoints de la API

### GET `/health`

Estado del servidor y estadísticas básicas.

### GET `/api/rooms`

Lista de salas públicas disponibles.

## 📡 Eventos WebSocket

### Cliente → Servidor

#### `host:create_room`

Crea una nueva sala.

```typescript
{
  name?: string;        // Nombre opcional de la sala
  maxPlayers: number;   // Máximo de jugadores (4-20)
  isPublic: boolean;    // Si la sala es pública
}
```

#### `player:join_room`

Un jugador se une a una sala existente.

```typescript
{
  roomCode: string; // Código de 6 caracteres de la sala
  playerName: string; // Nombre del jugador
}
```

#### `host:update_config`

El host actualiza la configuración del juego.

```typescript
{
  undercoverCount?: number;
  mrWhiteCount?: number;
  timers?: { clues: number; voting: number; tiebreak: number };
  options?: { showVoteCounts: boolean; revealAtEnd: boolean; /* ... */ };
}
```

#### `host:start_game`

El host inicia la partida.

#### `player:ack_word_seen`

El jugador confirma haber visto su palabra.

### Servidor → Cliente

#### `server:room_created`

Confirmación de sala creada.

```typescript
{
  room: Room; // Información completa de la sala
}
```

#### `server:player_joined`

Un jugador se unió a la sala.

```typescript
{
  player: Player; // Información del jugador
  room: Room; // Estado actualizado de la sala
}
```

#### `server:game_started`

El juego ha comenzado.

```typescript
{
  gameState: GameState; // Estado completo del juego
}
```

#### `server:word_assigned`

Palabra asignada al jugador (privada).

```typescript
{
  role: PlayerRole;      // Rol del jugador
  word?: string;         // Palabra (no para Mr. White)
}
```

#### `server:error`

Error del servidor.

```typescript
{
  message: string;       // Mensaje de error
  code?: string;         // Código de error opcional
}
```

## 🎮 Flujo del Juego

### 1. Creación de Sala

- Host crea sala con `host:create_room`
- Servidor genera código único (ej: "F7QKZG")
- Host recibe confirmación con `server:room_created`

### 2. Unión de Jugadores

- Jugadores se unen con `player:join_room`
- Servidor valida código y nombre
- Todos reciben notificación con `server:player_joined`

### 3. Configuración

- Host ajusta parámetros con `host:update_config`
- Servidor valida configuración
- Todos reciben actualización con `server:config_updated`

### 4. Inicio del Juego

- Host inicia con `host:start_game`
- Servidor asigna roles y palabras
- Todos reciben `server:game_started`
- Cada jugador recibe su palabra con `server:word_assigned`

### 5. Fase de Palabras

- Jugadores confirman haber visto su palabra
- Servidor monitorea progreso
- Cuando todos confirman, comienza fase de pistas

## 🔧 Configuración

### Variables de Entorno

| Variable           | Descripción                | Valor por Defecto       |
| ------------------ | -------------------------- | ----------------------- |
| `PORT`             | Puerto del servidor        | `3001`                  |
| `NODE_ENV`         | Entorno de ejecución       | `development`           |
| `CLIENT_URL`       | URL del cliente frontend   | `http://localhost:5173` |
| `CLEANUP_INTERVAL` | Intervalo de limpieza (ms) | `3600000` (1h)          |

### Configuración de TypeScript

- **Target**: ES2022
- **Module**: ESNext
- **Strict Mode**: Habilitado
- **Source Maps**: Habilitados
- **Declaration Files**: Generados

## 🧪 Testing

```bash
# Ejecutar tests (cuando se implementen)
npm test

# Tests en modo watch
npm run test:watch
```

## 📊 Monitoreo

### Endpoint de Salud

```bash
curl http://localhost:3001/health
```

Respuesta:

```json
{
  "status": "OK",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "rooms": 5,
  "players": 23
}
```

### Logs del Servidor

- Conexiones de sockets
- Creación/eliminación de salas
- Eventos del juego
- Errores y warnings

## 🚨 Manejo de Errores

### Códigos de Error

| Código                 | Descripción                           |
| ---------------------- | ------------------------------------- |
| `INVALID_PLAYER_COUNT` | Número de jugadores inválido          |
| `ROOM_NOT_FOUND`       | Sala no encontrada                    |
| `GAME_ALREADY_STARTED` | La partida ya comenzó                 |
| `INVALID_PLAYER_NAME`  | Nombre de jugador inválido            |
| `JOIN_FAILED`          | No se pudo unir a la sala             |
| `NOT_HOST`             | Solo el host puede realizar la acción |
| `INVALID_CONFIG`       | Configuración inválida                |
| `INTERNAL_ERROR`       | Error interno del servidor            |

### Logs de Error

Todos los errores se registran en consola con:

- Timestamp
- Socket ID
- Código de error
- Mensaje descriptivo
- Stack trace (en desarrollo)

## 🔒 Seguridad

- **CORS**: Configurado para permitir solo el origen del cliente
- **Helmet**: Headers de seguridad HTTP
- **Validación**: Todos los datos de entrada se validan
- **Sanitización**: Los datos se limpian antes de procesar

## 📈 Escalabilidad

### Optimizaciones Actuales

- Mapeo eficiente de sockets a jugadores
- Limpieza automática de salas inactivas
- Gestión de memoria optimizada

### Futuras Mejoras (FASE 3)

- Base de datos para persistencia
- Redis para caché y sesiones
- Load balancing para múltiples instancias
- Métricas y monitoreo avanzado

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature
3. Implementa con TypeScript
4. Añade tests si es necesario
5. Asegúrate de que compile sin errores
6. Abre un Pull Request

## 📄 Licencia

MIT License - ver archivo LICENSE para detalles.

---

**¡El servidor está listo para la FASE 2!** 🚀
