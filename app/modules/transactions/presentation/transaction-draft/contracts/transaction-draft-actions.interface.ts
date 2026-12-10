import type { SaveTransactionDraftInput } from './save-transaction-draft-input.interface';
import type { TransactionDraft } from './transaction-draft.interface';

/**
 * Define las operaciones permitidas sobre
 * el estado del borrador de transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export interface TransactionDraftActions {
  /**
   * Guarda o actualiza un borrador editable.
   *
   * @param input - Información validada.
   * @returns Borrador resultante.
   */
  saveDraft(input: SaveTransactionDraftInput): TransactionDraft;

  /**
   * Bloquea el borrador para iniciar una operación.
   *
   * @returns Borrador que será enviado al servidor.
   */
  beginSubmission(): TransactionDraft;

  /**
   * Marca una operación como incierta.
   *
   * @remarks
   * Conserva la información y la clave
   * de idempotencia original.
   */
  markUncertain(): void;

  /**
   * Habilita un nuevo intento después de
   * confirmar que la operación no fue ejecutada.
   */
  markRejected(): void;

  /**
   * Limpia el borrador después de confirmar
   * el éxito de la operación.
   * @param transactionId - Comprobante validado cuando está disponible.
   */
  completeSubmission(transactionId?: string): void;

  /**
   * Descarta un borrador editable.
   */
  clearDraft(): void;
}
