import type { TransactionReviewSummary } from '../../contracts/transaction-review-summary.interface';
/** Propiedades del resumen visual. */
export interface TransactionReviewSummaryProps {
  /** Resumen validado.
   * @remarks
   * Tipo: `TransactionReviewSummary`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly summary: TransactionReviewSummary;
}
