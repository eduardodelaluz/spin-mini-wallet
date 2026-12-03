/**
 * Normaliza un identificador de inicio de sesión.
 *
 * @param identifier - Email o teléfono capturado.
 * @returns Identificador normalizado.
 */
export function normalizeLoginIdentifier(identifier: string): string {
  const value = identifier.trim();

  if (value.includes('@')) {
    return value.toLowerCase();
  }

  return value.replace(/[\s()-]/g, '');
}
