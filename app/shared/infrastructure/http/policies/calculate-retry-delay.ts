/**
 * Calcula el tiempo de espera previo
 * a un nuevo intento HTTP.
 *
 * @remarks
 * Aplica Exponential Backoff con Full Jitter.
 *
 * Si el servidor proporciona Retry-After,
 * dicho valor actúa como espera mínima.
 *
 * @param attempt - Número del intento fallido.
 * @param baseDelayMs - Espera inicial.
 * @param maxDelayMs - Límite del backoff local.
 * @param retryAfterMs - Espera indicada por el servidor.
 * @param random - Generador aleatorio inyectable.
 * @returns Tiempo de espera en milisegundos.
 */
export function calculateRetryDelay(
  attempt: number,
  baseDelayMs: number,
  maxDelayMs: number,
  retryAfterMs: number | null = null,
  random: () => number = Math.random
): number {
  const exponentialDelay = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
  const jitterDelay = Math.floor(random() * exponentialDelay);

  return Math.max(jitterDelay, retryAfterMs ?? 0);
}
