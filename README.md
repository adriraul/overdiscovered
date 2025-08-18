# 🕵️ UNDERCOVER - Juego de Mesa Digital

Un juego de deducción social donde los jugadores deben descubrir quién está infiltrado entre los ciudadanos.

## 🎯 Estado del Proyecto

**FASE 1 (MVP) - COMPLETADA** ✅
- Funcionalidad básica del juego
- Pantallas principales implementadas
- Lógica de juego local
- Estructura base del proyecto

**FASE 2 (Próximamente)** 🚧
- WebSockets para multijugador real
- Sistema de salas
- Chat en tiempo real

**FASE 3 (Futuro)** 🔮
- Funcionalidades avanzadas
- Sistema de puntuación
- Estadísticas detalladas

## 🚀 Instalación y Ejecución

### Prerrequisitos
- Node.js v21.2.0 o superior
- npm

### Instalación
```bash
# Clonar el repositorio
git clone <repository-url>
cd overdiscovered

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Construir para producción
npm run build
```

### Tecnologías Utilizadas
- **Frontend**: React 18 + TypeScript
- **Estilos**: Tailwind CSS
- **Build Tool**: Vite
- **Gestión de Estado**: React Hooks personalizados

## 🎮 Cómo Jugar

### 1. Configuración de Partida
- Define el número total de jugadores (4-20)
- Configura cuántos undercovers habrá (mínimo 1)
- Opcionalmente añade Mr. White (0 o más)
- Los ciudadanos se calculan automáticamente

### 2. Reparto de Palabras
- Cada jugador ve su rol y palabra de forma privada
- **Ciudadanos**: Todos ven la misma palabra
- **Undercovers**: Ven una palabra similar pero diferente
- **Mr. White**: No tiene palabra, debe improvisar

### 3. Fase de Pistas
- Los jugadores se turnan para dar pistas sobre su palabra
- Los undercovers deben ser sutiles para no ser descubiertos
- Mr. White debe confundir sin conocer la palabra real

### 4. Votación
- Todos votan por quién creen que es el undercover
- El jugador más votado es eliminado
- Se revela su rol y palabra

### 5. Condiciones de Victoria
- **Ciudadanos ganan**: Si eliminan a todos los undercovers
- **Undercovers ganan**: Si quedan igualados en número con los ciudadanos
- **Mr. White gana**: Si sobrevive hasta el final (implementado en FASE 2)

## 📱 Pantallas del Juego

### 🏠 Pantalla de Inicio
- Logo del juego
- Botón principal "JUGAR"
- Botones secundarios (Reglas, Ajustes)

### ⚙️ Configuración
- Sliders para configurar roles
- Validación en tiempo real
- Resumen de la configuración

### 🎭 Reparto de Palabras
- Proceso secuencial por jugador
- Visualización del progreso
- Palabras y roles privados

### 💡 Fase de Pistas
- Instrucciones de la ronda
- Lista de jugadores vivos
- Notas sobre el sistema MVP

### 🗳️ Votación
- Selección de jugador a eliminar
- Confirmación de voto
- Revelación del resultado

### 🏆 Fin de Juego
- Banner de victoria
- Resumen completo de la partida
- Estadísticas de jugadores
- Opciones de revancha

## 🏗️ Arquitectura del Proyecto

```
src/
├── components/          # Componentes reutilizables
├── screens/            # Pantallas principales del juego
├── hooks/              # Hooks personalizados (useGame)
├── types/              # Definiciones de tipos TypeScript
├── data/               # Datos del juego (palabras)
├── utils/              # Utilidades y helpers
└── store/              # Estado global (FASE 2)
```

### Estructura de Datos
- **GameState**: Estado principal del juego
- **Player**: Información de cada jugador
- **WordPair**: Pares de palabras relacionadas
- **GameConfig**: Configuración de la partida

## 🎨 Características de la UI

- **Diseño Responsive**: Funciona en móvil y escritorio
- **Tema Oscuro**: Gradientes y efectos de cristal
- **Animaciones**: Transiciones suaves y efectos hover
- **Colores por Rol**: 
  - 🔵 Azul: Ciudadanos
  - 🔴 Rojo: Undercovers
  - 🟡 Amarillo: Mr. White

## 🔧 Funcionalidades MVP

### ✅ Implementado
- Flujo completo del juego
- Configuración de partida
- Reparto de palabras
- Sistema de votación
- Lógica de victoria
- Interfaz de usuario completa

### 🚧 Pendiente (FASE 2)
- Multijugador en tiempo real
- Sistema de salas
- Chat y comunicación
- Timers automáticos
- Gestión de empates
- Reconexión de jugadores

### 🔮 Futuro (FASE 3)
- Sistema de puntuación
- Estadísticas avanzadas
- Modos de juego especiales
- Personalización de temas
- Multiidioma

## 🐛 Solución de Problemas

### Error de Compilación
Si encuentras errores de TypeScript:
```bash
npm run build
```

### Problemas de Tailwind
Si los estilos no se aplican:
```bash
npm install -D @tailwindcss/postcss
```

### Versión de Node
El proyecto requiere Node.js v21.2.0 o superior.

## 🤝 Contribución

Este proyecto está en desarrollo activo. Las contribuciones son bienvenidas:

1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 🙏 Agradecimientos

- Inspirado en el juego de mesa "Undercover"
- Desarrollado con React y TypeScript
- Estilizado con Tailwind CSS

---

**¡Disfruta jugando Undercover!** 🎮✨
