/**
 * Define la entrada para consultar
 * el estado de una transferencia.
 */
export interface GetOperationStatusInput {
  /**
   * Identificador del propietario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly userId: string;

  /**
   * Clave de idempotencia.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly idempotencyKey: string;
}
