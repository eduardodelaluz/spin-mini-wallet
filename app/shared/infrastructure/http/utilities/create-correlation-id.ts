/**
 * Genera un identificador único de correlación.
 *
 * @remarks
 * Utiliza la implementación criptográfica
 * disponible en Node.js y navegadores modernos.
 *
 * @returns Identificador UUID.
 */
export function createCorrelationId(): string {
  return globalThis.crypto.randomUUID();
}
