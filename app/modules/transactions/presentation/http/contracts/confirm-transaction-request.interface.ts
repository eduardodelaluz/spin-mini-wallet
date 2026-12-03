/**
 * Representa la información que el navegador
 * puede proporcionar para una transferencia.
 */
export interface ConfirmTransactionRequest {
  /**
   * Identificador del destinatario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly recipientId: string;

  /**
   * Importe expresado en centavos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly amountInCents: number;
}
