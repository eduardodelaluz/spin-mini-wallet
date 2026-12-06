import type { TransactionDraftStore } from '../types/transaction-draft-store.type';
import type { TransactionDraftStatus } from '../types/transaction-draft-status.type';

/**
 * Recupera el estado actual del flujo.
 *
 * @param state - Estado del store.
 * @returns Estado del borrador.
 */
export function selectTransactionDraftStatus(state: TransactionDraftStore): TransactionDraftStatus {
  return state.status;
}
