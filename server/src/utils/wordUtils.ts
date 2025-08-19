import { WordPair } from "../types/game.js";

// Base de datos de palabras (en la FASE 3 se podría mover a una base de datos real)
const wordPairs: WordPair[] = [
  {
    id: "1",
    citizen: "perro",
    undercover: "gato",
    category: "mascotas",
    language: "es",
    difficulty: "easy",
  },
  {
    id: "2",
    citizen: "café",
    undercover: "té",
    category: "bebidas calientes",
    language: "es",
    difficulty: "easy",
  },
  {
    id: "3",
    citizen: "sol",
    undercover: "luna",
    category: "astros",
    language: "es",
    difficulty: "easy",
  },
  {
    id: "4",
    citizen: "mar",
    undercover: "río",
    category: "agua",
    language: "es",
    difficulty: "easy",
  },
  {
    id: "5",
    citizen: "árbol",
    undercover: "flor",
    category: "plantas",
    language: "es",
    difficulty: "easy",
  },
  {
    id: "6",
    citizen: "coche",
    undercover: "moto",
    category: "vehículos",
    language: "es",
    difficulty: "medium",
  },
  {
    id: "7",
    citizen: "libro",
    undercover: "revista",
    category: "lectura",
    language: "es",
    difficulty: "medium",
  },
  {
    id: "8",
    citizen: "pizza",
    undercover: "hamburguesa",
    category: "comida rápida",
    language: "es",
    difficulty: "medium",
  },
  {
    id: "9",
    citizen: "teléfono",
    undercover: "tablet",
    category: "tecnología",
    language: "es",
    difficulty: "medium",
  },
  {
    id: "10",
    citizen: "playa",
    undercover: "montaña",
    category: "naturaleza",
    language: "es",
    difficulty: "medium",
  },
  {
    id: "11",
    citizen: "fútbol",
    undercover: "baloncesto",
    category: "deportes",
    language: "es",
    difficulty: "hard",
  },
  {
    id: "12",
    citizen: "piano",
    undercover: "guitarra",
    category: "instrumentos",
    language: "es",
    difficulty: "hard",
  },
  {
    id: "13",
    citizen: "hospital",
    undercover: "farmacia",
    category: "salud",
    language: "es",
    difficulty: "hard",
  },
  {
    id: "14",
    citizen: "avión",
    undercover: "tren",
    category: "transporte",
    language: "es",
    difficulty: "hard",
  },
  {
    id: "15",
    citizen: "casa",
    undercover: "apartamento",
    category: "vivienda",
    language: "es",
    difficulty: "hard",
  },
];

// Historial de palabras usadas recientemente para evitar repeticiones
const recentlyUsedWords: Set<string> = new Set();
const MAX_RECENT_WORDS = 5;

/**
 * Selecciona un par de palabras aleatorio
 * Evita palabras usadas recientemente
 */
export function selectRandomWordPair(): WordPair {
  // Filtrar palabras no usadas recientemente
  const availableWords = wordPairs.filter(
    (wp) => !recentlyUsedWords.has(wp.id)
  );

  // Si todas han sido usadas recientemente, limpiar el historial
  if (availableWords.length === 0) {
    recentlyUsedWords.clear();
    return selectRandomWordPair();
  }

  // Seleccionar palabra aleatoria
  const randomIndex = Math.floor(Math.random() * availableWords.length);
  const selectedWord = availableWords[randomIndex];

  if (selectedWord) {
    // Añadir al historial de palabras recientes
    recentlyUsedWords.add(selectedWord.id);

    // Mantener solo las últimas MAX_RECENT_WORDS
    if (recentlyUsedWords.size > MAX_RECENT_WORDS) {
      const firstWord = recentlyUsedWords.values().next().value;
      if (firstWord) {
        recentlyUsedWords.delete(firstWord);
      }
    }

    return selectedWord;
  }

  // Fallback: si algo sale mal, devolver la primera palabra
  return wordPairs[0]!;
}

/**
 * Selecciona un par de palabras por dificultad
 */
export function selectWordPairByDifficulty(
  difficulty: "easy" | "medium" | "hard"
): WordPair {
  const wordsByDifficulty = wordPairs.filter(
    (wp) => wp.difficulty === difficulty
  );

  if (wordsByDifficulty.length === 0) {
    return selectRandomWordPair();
  }

  const randomIndex = Math.floor(Math.random() * wordsByDifficulty.length);
  const selectedWord = wordsByDifficulty[randomIndex];
  return selectedWord || selectRandomWordPair();
}

/**
 * Selecciona un par de palabras por categoría
 */
export function selectWordPairByCategory(category: string): WordPair | null {
  const wordsByCategory = wordPairs.filter(
    (wp) => wp.category.toLowerCase() === category.toLowerCase()
  );

  if (wordsByCategory.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * wordsByCategory.length);
  const selectedWord = wordsByCategory[randomIndex];
  return selectedWord || null;
}

/**
 * Obtiene todas las categorías disponibles
 */
export function getAvailableCategories(): string[] {
  const categories = new Set(wordPairs.map((wp) => wp.category));
  return Array.from(categories).sort();
}

/**
 * Obtiene estadísticas de las palabras
 */
export function getWordStats(): {
  total: number;
  byDifficulty: Record<string, number>;
  byCategory: Record<string, number>;
} {
  const byDifficulty: Record<string, number> = {};
  const byCategory: Record<string, number> = {};

  wordPairs.forEach((wp) => {
    byDifficulty[wp.difficulty] = (byDifficulty[wp.difficulty] || 0) + 1;
    byCategory[wp.category] = (byCategory[wp.category] || 0) + 1;
  });

  return {
    total: wordPairs.length,
    byDifficulty,
    byCategory,
  };
}

/**
 * Busca palabras por texto (para futuras funcionalidades)
 */
export function searchWords(query: string): WordPair[] {
  const lowerQuery = query.toLowerCase();

  return wordPairs.filter(
    (wp) =>
      wp.citizen.toLowerCase().includes(lowerQuery) ||
      wp.undercover.toLowerCase().includes(lowerQuery) ||
      wp.category.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Obtiene palabras por idioma
 */
export function getWordsByLanguage(language: string): WordPair[] {
  return wordPairs.filter((wp) => wp.language === language);
}
