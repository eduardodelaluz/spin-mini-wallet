/**
 * Define un mecanismo para consultar
 * la fecha y hora actuales.
 *
 * @remarks
 * Permite sustituir el reloj del sistema
 * durante las pruebas automatizadas.
 */
export interface ClockPort {
  /**
   * Recupera la fecha y hora actuales.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @returns Fecha y hora actuales.
   */
  now(): Date;
}
