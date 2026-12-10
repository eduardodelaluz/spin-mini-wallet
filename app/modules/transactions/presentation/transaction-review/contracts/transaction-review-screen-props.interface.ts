/** Contrato de TransactionReviewScreenProps. */
export interface TransactionReviewScreenProps {
  /** Saldo serializable en centavos.
   * @remarks
   * Tipo: `number`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly balanceInCents: number;

  /**
   * Identificador verificado de la sesión que abrió la revisión.
   *
   * @remarks
   * Tipo: `string`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly sessionId?: string;
}
