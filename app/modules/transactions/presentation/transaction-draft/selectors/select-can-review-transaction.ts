import type { TransactionDraftStore } from '../types/transaction-draft-store.type';

/**
 * Determina si existe un borrador editable
 * que puede presentarse para revisión.
 *
 * @remarks
 * No garantiza que el saldo siga disponible
 * ni que el servidor autorice la transferencia.
 *
 * @param state - Estado del store.
 * @returns Verdadero cuando puede revisarse.
 */
export function selectCanReviewTransaction(state: TransactionDraftStore): boolean {
  return state.status === 'draft';
}
