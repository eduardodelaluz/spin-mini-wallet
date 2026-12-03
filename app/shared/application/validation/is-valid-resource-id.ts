/**
 * Valida identificadores de recursos utilizados
 * por los casos de uso.
 *
 * @param value - Identificador recibido.
 * @returns Indica si el identificador es válido.
 */
export function isValidResourceId(value: string): boolean {
  return /^[a-zA-Z0-9_-]{1,128}$/.test(value);
}
