'use client';

import { useState, type ReactElement } from 'react';

import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';
import { TransactionDraftContext } from '../context/transaction-draft.context';
import { createTransactionDraftStore } from '../store/create-transaction-draft-store';
import type { TransactionDraftStoreApi } from '../types/transaction-draft-store-api.type';

/**
 * Proporciona una instancia independiente
 * del store de transferencias.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Conserva la misma instancia durante el ciclo
 * de vida del proveedor.
 *
 * No persiste información en el navegador.
 *
 * @param props - Propiedades del proveedor.
 * @returns Proveedor del store.
 */
export function TransactionDraftProvider({ children }: LayoutProps): ReactElement {
  const [store] = useState((): TransactionDraftStoreApi =>
    createTransactionDraftStore({
      generateIdempotencyKey: (): string => globalThis.crypto.randomUUID(),
    })
  );

  return (
    <TransactionDraftContext.Provider value={store}>{children}</TransactionDraftContext.Provider>
  );
}
