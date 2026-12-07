import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
/** Contrato de TransactionReviewSummary. */
export interface TransactionReviewSummary {
  /** Destinatario seleccionado.
   * @remarks
   * Tipo: `ContactSummary`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly recipient: ContactSummary;
  /** Importe en centavos.
   * @remarks
   * Tipo: `number`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly amountInCents: number;
  /** Saldo disponible.
   * @remarks
   * Tipo: `number`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly balanceInCents: number;
  /** Saldo estimado.
   * @remarks
   * Tipo: `number`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly remainingBalanceInCents: number;
}
