import type { TransactionDraftState } from '../contracts/transaction-draft-state.interface';
import type { TransactionDraftActions } from '../contracts/transaction-draft-actions.interface';

/**
 * Representa la composición del estado
 * y las operaciones del store.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export type TransactionDraftStore = TransactionDraftState & TransactionDraftActions;
