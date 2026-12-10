'use client';

import { useEffect, useRef, type ReactElement } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';
import { LoadingState } from '@shared/presentation/design-system/components/loading-state/loading-state';
import {
  useTransactionDraftContext,
  useTransactionDraftStore,
} from '../hooks/use-transaction-draft-store';
import { selectTransactionDraftStatus } from '../selectors/select-transaction-draft-status';
import { resolveDraftNavigation } from './resolve-draft-navigation';

/**
 * Aplica la política de navegación dentro del proveedor de transferencias.
 * @remarks
 * Acceso: público mediante exportación del módulo.
 * Oculta los hijos durante el reemplazo de ruta y la cancelación explícita.
 * @param props - Contenido del flujo.
 * @returns Contenido permitido o indicador de navegación.
 */
export function TransactionDraftNavigationGuard({ children }: LayoutProps): ReactElement {
  const pathname = usePathname();
  const router = useRouter();
  const store = useTransactionDraftContext();
  const status = useTransactionDraftStore(selectTransactionDraftStatus);
  const isLeaving = useTransactionDraftStore((state) => state.isLeaving);
  const confirmedId = useTransactionDraftStore((state) => state.confirmedTransactionId);
  const destination = confirmedId === null ? resolveDraftNavigation(pathname, status) : null;

  const requestedDestination = useRef<string | null>(null);

  useEffect(() => {
    if (destination === null) {
      requestedDestination.current = null;
      return;
    }

    const current = store.getState();
    if (
      destination !== requestedDestination.current &&
      !current.isLeaving &&
      current.confirmedTransactionId === null &&
      destination === resolveDraftNavigation(pathname, current.status)
    ) {
      requestedDestination.current = destination;
      router.replace(destination);
    }
  }, [destination, isLeaving, pathname, router, store]);

  if (isLeaving || destination !== null) {
    return <LoadingState message="Preparando transferencia…" />;
  }

  return <>{children}</>;
}
