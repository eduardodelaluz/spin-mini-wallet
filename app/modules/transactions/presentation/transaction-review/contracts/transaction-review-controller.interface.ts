import type { TransactionConfirmationController } from './transaction-confirmation-controller.interface';
import type { TransactionReviewState } from './transaction-review-state.type';
/** Operaciones de la pantalla. */
export interface TransactionReviewController {
  /** Estado actual.
   * @remarks
   * Tipo: `TransactionReviewState`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly state: TransactionReviewState;
  /** Consulta en curso.
   * @remarks
   * Tipo: `boolean`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly isFetching: boolean;
  /**
   * Control de confirmación de esta sesión.
   *
   * @remarks
   * Tipo: `TransactionConfirmationController`. Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly confirmation?: TransactionConfirmationController;

  /** Regresa al formulario sin borrar el borrador. */
  edit(): void;
  /** Elimina el borrador editable y regresa al inicio. */
  cancel(): void;
  /** Reintenta la consulta. */
  retry(): void;
}
