import type { StoreApi } from 'zustand/vanilla';

import type { TransactionDraftStore } from './transaction-draft-store.type';

/**
 * Define la interfaz de acceso a una instancia
 * independiente del store de Zustand.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export type TransactionDraftStoreApi = StoreApi<TransactionDraftStore>;
