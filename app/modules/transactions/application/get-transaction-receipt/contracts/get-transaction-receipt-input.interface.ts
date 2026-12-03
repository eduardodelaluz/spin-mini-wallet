/**
 * Define la información necesaria para recuperar
 * el comprobante de una transacción.
 */
export interface GetTransactionReceiptInput {
  /**
   * Identificador del usuario autenticado.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura (`readonly`).
   *
   * Debe obtenerse de la sesión validada por el servidor.
   */
  readonly userId: string;

  /**
   * Identificador único de la transacción.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura (`readonly`).
   */
  readonly transactionId: string;
}
