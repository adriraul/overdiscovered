# OVERDISCOVERED - Documentación Completa del Proyecto

## 📋 ÍNDICE
1. [Descripción del Juego](#descripción-del-juego)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Tecnologías Utilizadas](#tecnologías-utilizadas)
4. [Estructura del Proyecto](#estructura-del-proyecto)
5. [Estado Actual del Desarrollo](#estado-actual-del-desarrollo)
6. [Lógica del Juego](#lógica-del-juego)
7. [Flujo de Pantallas](#flujo-de-pantallas)
8. [Plan de Desarrollo](#plan-de-desarrollo)
9. [Problemas Resueltos](#problemas-resueltos)
10. [Próximos Pasos](#próximos-pasos)

---

## 🎮 DESCRIPCIÓN DEL JUEGO

### **Concepto Base**
"Overdiscovered" es una implementación web del juego de mesa "Undercover" (también conocido como "Spyfall" o "The Resistance"). Es un juego de deducción social donde los jugadores deben identificar a los "infiltrados" entre ellos.

### **Mecánicas del Juego**
- **Jugadores**: 4-12 personas
- **Roles**: Ciudadanos, Undercover, Mr. White
- **Objetivo**: Los ciudadanos deben identificar a los undercover, los undercover deben pasar desapercibidos
- **Palabras**: Cada ronda se asigna un par de palabras similares (ej: "café" vs "té")
- **Fases**: Distribución de palabras → Pistas → Votación → Eliminación → Repetición o fin

### **Reglas Específicas**
1. **Ciudadanos**: Reciben la palabra principal, deben dar pistas sutiles
2. **Undercover**: Reciben palabra similar, deben confundir sin ser obvios
3. **Mr. White**: No recibe palabra, debe improvisar y confundir
4. **Pistas**: Cada jugador da una pista por turno
5. **Votación**: Todos votan por quién eliminar
6. **Victoria**: Ciudadanos eliminan a todos los undercover, o undercover sobreviven hasta el final

---

## 🏗️ ARQUITECTURA DEL SISTEMA

### **Arquitectura Cliente-Servidor**
```
┌─────────────────┐    WebSocket    ┌─────────────────┐
│   Frontend      │ ◄──────────────► │    Backend      │
│   (React)       │                  │   (Node.js)     │
│                 │                  │                 │
│ - Game UI       │                  │ - Game Logic    │
│ - State Mgmt    │                  │ - Room Mgmt     │
│ - Socket Client │                  │ - Socket Server │
└─────────────────┘                  └─────────────────┘
```

### **Patrón de Comunicación**
- **WebSockets**: Comunicación bidireccional en tiempo real
- **Eventos**: Sistema de eventos para sincronización
- **Estado Compartido**: El servidor es la fuente de verdad
- **Clientes Sincronizados**: Todos ven el mismo estado del juego

---

## 🛠️ TECNOLOGÍAS UTILIZADAS

### **Frontend**
- **React 18**: Framework principal con hooks modernos
- **TypeScript**: Tipado estático para robustez
- **Tailwind CSS**: Framework CSS utility-first
- **Vite**: Build tool y dev server
- **Socket.io-client**: Cliente WebSocket

### **Backend**
- **Node.js**: Runtime de JavaScript
- **Express**: Framework web minimalista
- **Socket.io**: Servidor WebSocket
- **TypeScript**: Tipado estático
- **tsx**: Runtime TypeScript para desarrollo

### **Herramientas de Desarrollo**
- **Git**: Control de versiones
- **npm**: Gestor de paquetes
- **ESLint/Prettier**: Linting y formateo (configurado pero no activo)

---

## 📁 ESTRUCTURA DEL PROYECTO

```
overdiscovered/
├── src/                          # Frontend React
│   ├── screens/                  # Pantallas del juego
│   │   ├── HomeScreen.tsx        # Pantalla principal
│   │   ├── LobbyScreen.tsx       # Crear/Unirse a sala
│   │   ├── RoomWaitingScreen.tsx # Esperando en sala
│   │   ├── WordDistributionScreen.tsx # Distribución de palabras
│   │   ├── CluesScreen.tsx       # Fase de pistas
│   │   ├── VotingScreen.tsx      # Fase de votación
│   │   └── GameOverScreen.tsx    # Pantalla final
│   ├── hooks/                    # Hooks personalizados
│   │   └── useGame.ts           # Lógica del juego
│   ├── services/                 # Servicios externos
│   │   └── socket.ts            # Cliente WebSocket
│   ├── types/                    # Tipos TypeScript
│   │   └── game.ts              # Interfaces del juego
│   ├── App.tsx                   # Componente principal
│   └── index.css                 # Estilos globales
├── server/                       # Backend Node.js
│   ├── src/                      # Código fuente
│   │   ├── models/               # Modelos de datos
│   │   │   └── RoomManager.ts    # Gestión de salas
│   │   ├── socket/               # Manejadores WebSocket
│   │   │   └── socketHandler.ts  # Eventos del socket
│   │   ├── types/                # Tipos del servidor
│   │   │   └── game.ts          # Interfaces del servidor
│   │   ├── utils/                # Utilidades
│   │   │   ├── roomUtils.ts      # Funciones de sala
│   │   │   └── wordUtils.ts      # Gestión de palabras
│   │   └── index.ts              # Punto de entrada
│   ├── package.json              # Dependencias del servidor
│   └── tsconfig.json             # Configuración TypeScript
├── package.json                  # Dependencias del frontend
├── tailwind.config.js            # Configuración Tailwind
├── tsconfig.json                 # Configuración TypeScript frontend
└── README.md                     # Documentación del proyecto
```

---

## 🚀 ESTADO ACTUAL DEL DESARROLLO

### **FASE 1: MVP Frontend ✅ COMPLETADA**
- ✅ Estructura del proyecto con Vite + React + TypeScript
- ✅ Pantallas básicas del juego
- ✅ Navegación entre pantallas
- ✅ Estilos con Tailwind CSS
- ✅ Tipos TypeScript básicos

### **FASE 2: WebSockets + Multiplayer (Parte 1/3) ✅ COMPLETADA**
- ✅ Servidor Node.js + Express + Socket.io
- ✅ Cliente WebSocket en React
- ✅ Sistema de lobby y creación de salas
- ✅ Gestión de jugadores en tiempo real
- ✅ Distribución de palabras y roles
- ✅ Fase de pistas con orden de turnos
- ✅ Sincronización en tiempo real entre clientes

### **FASE 2: WebSockets + Multiplayer (Parte 2/3) ✅ COMPLETADA**
- ✅ Sistema de votación completo
- ✅ Fase de eliminación funcional
- ✅ Lógica de victoria implementada
- ✅ Transición a GameOverScreen
- ✅ Sincronización en tiempo real entre clientes
- ✅ Manejo correcto de jugadores eliminados

### **FASE 2: WebSockets + Multiplayer (Parte 3/3) 🔄 EN PROGRESO**
- ❌ Manejo de errores robusto
- ❌ Reconexión de jugadores
- ❌ Modo espectador
- ❌ Persistencia de estado

### **FASE 3: Características Avanzadas ⏳ PENDIENTE**
- ❌ Sistema de partidas
- ❌ Estadísticas de jugadores
- ❌ Personalización avanzada
- ❌ Múltiples idiomas

---

## 🎯 LÓGICA DEL JUEGO

### **Flujo Principal del Juego**
```
1. Lobby → 2. Sala → 3. Configuración → 4. Inicio → 5. Distribución → 6. Pistas → 7. Votación → 8. Eliminación → 9. Repetición o Fin
```

### **Estados del Juego (GameState)**
```typescript
type GameStatus = 
  | "lobby"           // Jugadores uniéndose
  | "wordDistribution" // Distribuyendo palabras
  | "clues"           // Fase de pistas
  | "voting"          // Fase de votación
  | "elimination"     // Mostrando eliminado
  | "gameOver"        // Juego terminado
```

### **Roles y Palabras**
```typescript
interface Player {
  role: "citizen" | "undercover" | "mrWhite";
  word?: string;  // undefined para Mr. White
  order?: number; // Orden en fase de pistas
}

interface WordPair {
  citizen: string;    // Palabra para ciudadanos
  undercover: string; // Palabra para undercover
}
```

### **Lógica de Turnos**
- **Orden de pistas**: Se genera aleatoriamente al inicio
- **Mr. White**: Siempre va al final del orden
- **Progresión**: Solo el jugador en turno puede avanzar
- **Sincronización**: Todos los clientes ven el mismo turno

---

## 🖥️ FLUJO DE PANTALLAS

### **1. HomeScreen**
- **Propósito**: Pantalla de bienvenida
- **Funcionalidad**: Botón para iniciar juego
- **Navegación**: → LobbyScreen

### **2. LobbyScreen**
- **Propósito**: Crear o unirse a sala
- **Funcionalidad**: 
  - Crear sala pública
  - Unirse con código de sala
  - Generación automática de nombres
- **Navegación**: → RoomWaitingScreen

### **3. RoomWaitingScreen**
- **Propósito**: Esperar en sala antes del juego
- **Funcionalidad**:
  - Mostrar código de sala
  - Lista de jugadores conectados
  - Botón "Iniciar Juego" (solo host)
  - Requisito: mínimo 4 jugadores
- **Navegación**: → WordDistributionScreen

### **4. WordDistributionScreen**
- **Propósito**: Mostrar palabra y rol a cada jugador
- **Funcionalidad**:
  - Mostrar rol individual (ciudadano/undercover/mrWhite)
  - Mostrar palabra (excepto Mr. White)
  - Botón "He visto mi palabra"
  - Progresión automática cuando todos confirman
- **Navegación**: → CluesScreen

### **5. CluesScreen**
- **Propósito**: Fase de pistas por turnos
- **Funcionalidad**:
  - Mostrar orden de turnos
  - Indicar jugador actual
  - Botón "Siguiente Turno" (solo jugador en turno)
  - Progresión automática a votación
- **Navegación**: → VotingScreen

### **6. VotingScreen**
- **Propósito**: Votar por jugador a eliminar
- **Funcionalidad**: ⏳ NO IMPLEMENTADA
- **Navegación**: → EliminationScreen

### **7. EliminationScreen**
- **Propósito**: Mostrar resultado de votación
- **Funcionalidad**: ⏳ NO IMPLEMENTADA
- **Navegación**: → CluesScreen (nueva ronda) o GameOverScreen

### **8. GameOverScreen**
- **Propósito**: Mostrar resultado final
- **Funcionalidad**: ⏳ NO IMPLEMENTADA
- **Navegación**: → HomeScreen

---

## 📊 PLAN DE DESARROLLO

### **FASE 2 (Parte 2/3) - PRÓXIMA**
**Objetivo**: Completar el flujo básico del juego

#### **VotingScreen - Sistema de Votación**
```typescript
// Funcionalidades a implementar:
- Mostrar lista de jugadores vivos
- Permitir votar por un jugador
- Contar votos en tiempo real
- Mostrar empates y desempates
- Determinar jugador eliminado
```

#### **EliminationScreen - Resultado de Votación**
```typescript
// Funcionalidades a implementar:
- Mostrar jugador eliminado
- Revelar rol del eliminado
- Verificar condiciones de victoria
- Decidir si continuar o terminar
```

#### **GameOverScreen - Fin del Juego**
```typescript
// Funcionalidades a implementar:
- Mostrar ganadores (ciudadanos/undercover)
- Revelar todos los roles
- Mostrar palabras utilizadas
- Botón para nueva partida
```

### **FASE 2 (Parte 3/3) - SIGUIENTE**
**Objetivo**: Robustez y características adicionales

#### **Manejo de Errores**
- Desconexiones de jugadores
- Reconexión automática
- Timeouts de inactividad
- Validación de datos

#### **Modo Espectador**
- Permitir unirse sin jugar
- Ver desarrollo del juego
- Chat de espectadores

#### **Persistencia de Estado**
- Guardar estado en memoria
- Recuperación tras crash
- Historial de partidas

### **FASE 3 - CARACTERÍSTICAS AVANZADAS**
**Objetivo**: Experiencia de usuario premium

#### **Sistema de Partidas**
- Múltiples rondas
- Puntuación acumulativa
- Rankings de jugadores

#### **Personalización**
- Temas visuales
- Sonidos y efectos
- Configuraciones avanzadas

#### **Multiidioma**
- Español (actual)
- Inglés
- Otros idiomas

---

## 🐛 PROBLEMAS RESUELTOS

### **1. Sincronización de Turnos (CRÍTICO)**
**Problema**: Cada cliente veía un orden diferente de turnos
**Causa**: `playerOrder` se generaba dos veces con `Math.random()`
**Solución**: Generar orden una sola vez y reutilizarlo
**Archivo**: `server/src/socket/socketHandler.ts`

### **2. Navegación entre Pantallas**
**Problema**: Los jugadores no navegaban correctamente
**Causa**: Conflicto de nombres en props y event handlers
**Solución**: Renombrar props y separar responsabilidades
**Archivo**: `src/screens/LobbyScreen.tsx`, `src/App.tsx`

### **3. Estado del Host**
**Problema**: El host no podía iniciar el juego
**Causa**: Eventos `server:you_are` no llegaban a tiempo
**Solución**: Re-enviar eventos cuando se solicitan datos
**Archivo**: `server/src/socket/socketHandler.ts`

### **4. Tipos TypeScript**
**Problema**: Errores de compilación por tipos estrictos
**Causa**: `exactOptionalPropertyTypes` habilitado
**Solución**: Hacer propiedades opcionales explícitas
**Archivo**: `server/src/types/game.ts`

### **5. Sistema de Votación y Eliminación (CRÍTICO)**
**Problema**: Los jugadores eliminados podían seguir votando y la pantalla de eliminación se quedaba en blanco
**Causa**: 
- Conflicto de nombres en funciones onGameOver
- Navegación incorrecta entre pantallas
- Timing incorrecto en eventos del servidor
**Solución**: 
- Renombrar funciones para evitar conflictos
- Implementar flujo correcto: Votación → Eliminación → GameOver
- Servidor siempre envía server:elimination_result antes de server:game_over
**Archivo**: `src/screens/VotingScreen.tsx`, `src/App.tsx`, `server/src/socket/socketHandler.ts`

### **6. Lógica de Victoria del Juego (CRÍTICO)**
**Problema**: El juego no determinaba correctamente el ganador ni transicionaba a GameOverScreen
**Causa**: 
- Estados del juego no sincronizados entre servidor y cliente
- Eventos enviados en orden incorrecto
**Solución**: 
- Servidor envía eventos en secuencia: elimination_result → game_over
- Frontend maneja correctamente la transición entre pantallas
- Validación robusta de payloads en eventos
**Archivo**: `server/src/socket/socketHandler.ts`, `src/screens/EliminationScreen.tsx`

---

## 🔄 PRÓXIMOS PASOS

### **Inmediato (Esta Sesión)**
1. **✅ COMPLETADO**: Sistema de votación y eliminación funcional
2. **✅ COMPLETADO**: Lógica de victoria implementada
3. **✅ COMPLETADO**: Transición correcta a GameOverScreen

### **Corto Plazo (1-2 sesiones)**
1. **Completar Fase 2 (Parte 3/3)**: Robustez y características adicionales
2. **Testing exhaustivo**: Probar flujo completo del juego
3. **Bug fixes**: Resolver problemas encontrados

### **Mediano Plazo (3-5 sesiones)**
1. **Completar Fase 2 (Parte 3/3)**: Robustez y características adicionales
2. **Testing exhaustivo**: Múltiples escenarios de juego
3. **Documentación**: Guías de usuario y desarrollador

### **Largo Plazo (6+ sesiones)**
1. **Fase 3**: Características avanzadas
2. **Deployment**: Preparar para producción
3. **Marketing**: Promocionar el juego

---

## 📝 NOTAS TÉCNICAS IMPORTANTES

### **WebSocket Events**
```typescript
// Cliente → Servidor
"host:create_room"           // Crear sala
"player:join_room"           // Unirse a sala
"host:update_config"         // Actualizar configuración
"host:start_game"            // Iniciar juego
"player:ack_word_seen"       // Confirmar palabra vista
"player:next_turn"           // Avanzar turno
"player:request_word"        // Solicitar palabra
"player:request_round_info"  // Solicitar info de ronda

// Servidor → Cliente
"server:room_created"        // Sala creada
"server:player_joined"       // Jugador se unió
"server:game_started"        // Juego iniciado
"server:word_assigned"       // Palabra asignada
"server:round_started"       // Ronda iniciada
"server:turn_changed"        // Turno cambiado
"server:phase_changed"       // Fase cambiada
"server:error"               // Error del servidor
```

### **Estado del Juego**
```typescript
interface GameState {
  gameStatus: "lobby" | "wordDistribution" | "clues" | "voting" | "elimination" | "gameOver";
  currentPhase: "lobby" | "wordDistribution" | "clues" | "voting" | "elimination" | "gameOver";
  currentRound: number;
  currentTurn?: number;        // Turno actual en fase de pistas
  players: Player[];
  selectedWordPair: WordPair | null;
  config: GameConfig;
  winner?: "citizens" | "undercover" | "mrWhite";
  startedAt?: Date | undefined;
  endedAt?: Date | undefined;
}
```

### **Configuración del Juego**
```typescript
interface GameConfig {
  totalPlayers: number;        // Total de jugadores
  undercoverCount: number;     // Número de undercover
  mrWhiteCount: number;        // Número de Mr. White
  citizenCount: number;        // Número de ciudadanos
  timers: {
    clues: number;             // Tiempo para pistas (segundos)
    voting: number;            // Tiempo para votación
    tiebreak: number;          // Tiempo para desempate
  };
  options: {
    showVoteCounts: boolean;   // Mostrar conteo de votos
    revealAtEnd: boolean;      // Revelar roles al final
    showWordsAtEnd: boolean;   // Mostrar palabras al final
    allowSpectators: boolean;  // Permitir espectadores
  };
}
```

---

## 🎯 RESUMEN EJECUTIVO

**Overdiscovered** es un juego web multiplayer de deducción social implementado con tecnologías modernas. El proyecto está en **Fase 2 (Parte 2/3)** con la funcionalidad básica de lobby, distribución de palabras, fase de pistas, **votación, eliminación y sistema de victoria completamente implementada**.

**Estado actual**: Sistema funcional de WebSockets con sincronización en tiempo real, **flujo completo del juego implementado y funcionando**, listo para implementar características de robustez y avanzadas.

**Próximo hito**: Completar la Fase 2 (Parte 3/3) implementando manejo de errores, reconexión de jugadores, modo espectador y persistencia de estado.

**Tecnologías**: React + TypeScript + Tailwind CSS (frontend), Node.js + Express + Socket.io + TypeScript (backend).

**Arquitectura**: Cliente-servidor con WebSockets para comunicación en tiempo real, servidor como fuente de verdad del estado del juego.

---

*Documento creado el: $(date)*
*Última actualización: $(date)*
*Versión del proyecto: Fase 2 (Parte 2/3) - Completada*
