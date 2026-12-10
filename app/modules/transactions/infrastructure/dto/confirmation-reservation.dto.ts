/**
 * Reserva persistida que impide iniciar otra transferencia en la cartera.
 */
export interface ConfirmationReservationDto {
  /**
   * Identificador del intento.
   *
   * @remarks
   * Tipo: `string` UUID v4. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly key: string;

  /**
   * Huella SHA-256 del payload inmutable.
   *
   * @remarks
   * Tipo: `string` hexadecimal. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly fingerprint: string;

  /**
   * Fase de la reserva.
   *
   * @remarks
   * Tipo: `'prepared' | 'executing'`. Acceso: público por contrato. Mutabilidad: solo lectura.
   * La fase de ejecución permanece hasta comprobar y reconocer el recibo.
   */
  readonly phase: 'prepared' | 'executing';
}
