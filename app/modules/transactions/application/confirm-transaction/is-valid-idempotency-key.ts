/**
 * Comprueba que una clave de idempotencia
 * corresponda al formato UUID versión 4.
 *
 * @param key - Clave recibida.
 * @returns Indica si el formato es válido.
 */
export function isValidIdempotencyKey(key: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(key);
}
