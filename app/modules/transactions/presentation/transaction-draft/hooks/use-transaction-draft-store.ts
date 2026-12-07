'use client';

import { useContext } from 'react';
import { useStore } from 'zustand';

import type { TransactionDraftStoreApi } from '../types/transaction-draft-store-api.type';
import type { TransactionDraftSelector } from '../types/transaction-draft-selector.type';
import { TransactionDraftContext } from '../context/transaction-draft.context';

/**
 * Recupera la instancia del store disponible
 * en el contexto de React.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * @returns Instancia del store de transferencias.
 * @throws Error Cuando no existe el proveedor.
 */
export function useTransactionDraftContext(): TransactionDraftStoreApi {
  const store: TransactionDraftStoreApi | null = useContext(TransactionDraftContext);

  if (store === null) {
    throw new Error('TransactionDraftProvider es obligatorio para utilizar el store.');
  }

  return store;
}

/**
 * Permite consumir una porción específica
 * del estado de transferencias.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * @typeParam TSelected - Tipo del valor seleccionado.
 * @param selector - Función de selección.
 * @returns Valor seleccionado del store.
 */
export function useTransactionDraftStore<TSelected>(
  selector: TransactionDraftSelector<TSelected>
): TSelected {
  const store: TransactionDraftStoreApi = useTransactionDraftContext();

  return useStore(store, selector);
}
