/**
 * Define los metadatos internos asociados
 * con un intento de comunicación HTTP.
 */
export interface RequestMetadata {
  /**
   * Identificador compartido entre intentos.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly correlationId: string;

  /**
   * Número del intento actual.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly attempt: number;

  /**
   * Momento de inicio del intento.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly startedAt: number;

  /**
   * Clave de idempotencia de la operación.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly idempotencyKey?: string;
}
