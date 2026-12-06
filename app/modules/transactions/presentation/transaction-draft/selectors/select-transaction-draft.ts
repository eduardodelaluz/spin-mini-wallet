import type { TransactionDraft } from '../contracts/transaction-draft.interface';
import type { TransactionDraftStore } from '../types/transaction-draft-store.type';

/**
 * Recupera el borrador actual de transferencia.
 *
 * @param state - Estado del store.
 * @returns Borrador existente o null.
 */
export function selectTransactionDraft(state: TransactionDraftStore): TransactionDraft | null {
  return state.draft;
}
