import type { ClockPort } from '@shared/application/ports/clock.port';

/**
 * Implementa el reloj mediante las
 * herramientas nativas de JavaScript.
 */
export class SystemClock implements ClockPort {
  /**
   * Recupera la fecha actual del sistema.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @returns Fecha y hora actuales.
   */
  public now(): Date {
    return new Date();
  }
}
