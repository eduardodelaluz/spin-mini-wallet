/**
 * Ejecuta una espera que puede ser cancelada.
 *
 * @param durationMs - Duración en milisegundos.
 * @param signal - Señal de cancelación.
 * @returns Promesa que finaliza después de la espera.
 * @throws Error cuando la espera es cancelada.
 */
export function abortableDelay(durationMs: number, signal: AbortSignal): Promise<void> {
  return new Promise<void>((resolve, reject): void => {
    if (signal.aborted) {
      reject(new Error('Espera cancelada.'));
      return;
    }

    const timer = setTimeout((): void => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, durationMs);

    /**
     * Cancela el temporizador y libera recursos.
     *
     * @returns No devuelve contenido.
     */
    function onAbort(): void {
      clearTimeout(timer);
      signal.removeEventListener('abort', onAbort);
      reject(new Error('Espera cancelada.'));
    }

    signal.addEventListener('abort', onAbort, {
      once: true,
    });
  });
}
