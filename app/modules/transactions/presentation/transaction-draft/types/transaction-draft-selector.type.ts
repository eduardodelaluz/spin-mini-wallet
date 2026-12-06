import type { TransactionDraftStore } from './transaction-draft-store.type';

/**
 * Define una función que selecciona una porción
 * específica del store de transferencias.
 *
 * @typeParam TSelected - Tipo del valor seleccionado.
 */
export type TransactionDraftSelector<TSelected> = (state: TransactionDraftStore) => TSelected;
