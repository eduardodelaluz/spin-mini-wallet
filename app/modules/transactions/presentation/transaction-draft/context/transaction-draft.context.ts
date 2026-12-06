'use client';

import { type Context, createContext } from 'react';

import type { TransactionDraftStoreApi } from '../types/transaction-draft-store-api.type';

/**
 * Contexto encargado de distribuir una instancia
 * del store de borradores de transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * El valor inicial null permite detectar
 * consumidores que no disponen del proveedor.
 */
export const TransactionDraftContext: Context<TransactionDraftStoreApi | null> =
  createContext<TransactionDraftStoreApi | null>(null);
