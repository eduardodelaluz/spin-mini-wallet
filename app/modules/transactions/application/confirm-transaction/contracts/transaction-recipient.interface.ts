/**
 * Representa la información del destinatario
 * necesaria para ejecutar una transferencia.
 */
export interface TransactionRecipient {
  /**
   * Identificador del destinatario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly id: string;

  /**
   * Nombre del destinatario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly name: string;
}
