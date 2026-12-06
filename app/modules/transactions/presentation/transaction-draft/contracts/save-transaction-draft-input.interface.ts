/**
 * Define los datos necesarios para guardar
 * o actualizar un borrador de transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export interface SaveTransactionDraftInput {
  /**
   * Importe expresado en centavos.
   *
   * @remarks
   * Tipo: `number`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly amountInCents: number;

  /**
   * Identificador del destinatario.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly recipientId: string;
}
