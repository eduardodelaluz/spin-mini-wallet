'use client';

import { useContext } from 'react';
import { useStore } from 'zustand';

import type { TransactionDraftSelector } from '../types/transaction-draft-selector.type';
import { TransactionDraftContext } from '../context/transaction-draft.context';
import type { TransactionDraftStoreApi } from '@modules/transactions/presentation/transaction-draft/types/transaction-draft-store-api.type';

/**
 * Permite consumir una porción específica
 * del store de transferencias.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Debe utilizarse dentro de un componente
 * descendiente de TransactionDraftProvider.
 *
 * @typeParam TSelected - Tipo del valor seleccionado.
 * @param selector - Función de selección.
 * @returns Valor seleccionado del store.
 * @throws Error Cuando no existe un proveedor.
 */
export function useTransactionDraftStore<TSelected>(
  selector: TransactionDraftSelector<TSelected>
): TSelected {
  const store: TransactionDraftStoreApi | null = useContext(TransactionDraftContext);

  if (store === null) {
    throw new Error('TransactionDraftProvider es obligatorio para utilizar el store.');
  }

  return useStore(store, selector);
}
