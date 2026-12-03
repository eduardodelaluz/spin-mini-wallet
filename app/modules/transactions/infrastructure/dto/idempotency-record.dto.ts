/**
 * Representa una operación financiera
 * previamente confirmada.
 */
export interface IdempotencyRecordDto {
  /**
   * Clave de idempotencia de la solicitud.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly key: string;

  /**
   * Huella del contenido de la solicitud.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly fingerprint: string;

  /**
   * Identificador de la transacción confirmada.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly transactionId: string;

  /**
   * Fecha de registro de la operación.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly createdAt: string;
}
