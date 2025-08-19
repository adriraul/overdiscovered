/**
 * Genera un código de sala aleatorio de 6 caracteres
 * Formato: 2 letras + 2 números + 2 letras (ej: "F7QKZG")
 */
export function generateRoomCode(): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  
  let code = '';
  
  // Primera letra
  code += letters[Math.floor(Math.random() * letters.length)];
  
  // Primer número
  code += numbers[Math.floor(Math.random() * numbers.length)];
  
  // Segunda letra
  code += letters[Math.floor(Math.random() * letters.length)];
  
  // Segundo número
  code += numbers[Math.floor(Math.random() * numbers.length)];
  
  // Tercera letra
  code += letters[Math.floor(Math.random() * letters.length)];
  
  // Cuarta letra
  code += letters[Math.floor(Math.random() * letters.length)];
  
  return code;
}

/**
 * Valida si un código de sala tiene el formato correcto
 */
export function validateRoomCode(code: string): boolean {
  const roomCodeRegex = /^[A-Z]\d[A-Z]\d[A-Z][A-Z]$/;
  return roomCodeRegex.test(code);
}

/**
 * Valida si un nombre de jugador es válido
 */
export function validatePlayerName(name: string): boolean {
  if (!name || name.trim().length === 0) return false;
  if (name.length < 2 || name.length > 20) return false;
  if (!/^[a-zA-Z0-9\s\-_]+$/.test(name)) return false;
  return true;
}

/**
 * Valida la configuración del juego
 */
export function validateGameConfig(config: {
  totalPlayers: number;
  undercoverCount: number;
  mrWhiteCount: number;
  citizenCount: number;
}): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (config.totalPlayers < 4 || config.totalPlayers > 20) {
    errors.push('El número total de jugadores debe estar entre 4 y 20');
  }
  
  if (config.undercoverCount < 1) {
    errors.push('Debe haber al menos 1 undercover');
  }
  
  if (config.undercoverCount >= config.citizenCount) {
    errors.push('Debe haber más ciudadanos que undercovers');
  }
  
  if (config.mrWhiteCount < 0) {
    errors.push('El número de Mr. White no puede ser negativo');
  }
  
  const total = config.undercoverCount + config.mrWhiteCount + config.citizenCount;
  if (total !== config.totalPlayers) {
    errors.push('La suma de roles debe igualar el total de jugadores');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Genera un nombre de jugador único en una sala
 */
export function generateUniquePlayerName(baseName: string, existingNames: string[]): string {
  if (!existingNames.includes(baseName)) {
    return baseName;
  }
  
  let counter = 1;
  let newName = `${baseName} ${counter}`;
  
  while (existingNames.includes(newName)) {
    counter++;
    newName = `${baseName} ${counter}`;
  }
  
  return newName;
}

/**
 * Formatea un código de sala para mejor legibilidad
 * Ej: "F7QKZG" -> "F7-QK-ZG"
 */
export function formatRoomCode(code: string): string {
  if (code.length !== 6) return code;
  return `${code.slice(0, 2)}-${code.slice(2, 4)}-${code.slice(4, 6)}`;
}
