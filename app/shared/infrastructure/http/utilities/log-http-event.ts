/**
 * Registra metadatos seguros de una operación HTTP.
 *
 * @param enabled - Habilita el registro.
 * @param event - Nombre del evento.
 * @param correlationId - Identificador de seguimiento.
 * @param attempt - Número del intento.
 * @param status - Estado HTTP, cuando existe.
 * @param durationMs - Duración del intento.
 * @returns No devuelve contenido.
 */
export function logHttpEvent(
  enabled: boolean,
  event: 'request' | 'response' | 'error',
  correlationId: string,
  attempt: number,
  status: number | null,
  durationMs: number
): void {
  if (!enabled) {
    return;
  }

  console.warn(
    JSON.stringify({
      category: 'http',
      event,
      correlationId,
      attempt,
      status,
      durationMs,
    })
  );
}
