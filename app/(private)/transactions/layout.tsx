import { Suspense, type ReactElement } from 'react';
import { TransactionDraftNavigationGuard } from '@modules/transactions/presentation/transaction-draft/navigation/transaction-draft-navigation-guard';
import { LoadingState } from '@shared/presentation/design-system/components/loading-state/loading-state';

import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';
import { TransactionDraftProvider } from '@modules/transactions/presentation/transaction-draft/providers/transaction-draft-provider';

/**
 * Define el layout compartido por las páginas
 * relacionadas con transferencias.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Conserva el borrador durante la navegación
 * entre las pantallas del flujo.
 *
 * No sustituye las verificaciones de sesión
 * y autorización realizadas por el servidor.
 *
 * @param props - Contenido del layout.
 * @returns Layout de transferencias.
 */
export default function TransactionsLayout({ children }: LayoutProps): ReactElement {
  return (
    <TransactionDraftProvider>
      <Suspense fallback={<LoadingState message="Preparando transferencia…" />}>
        <TransactionDraftNavigationGuard>{children}</TransactionDraftNavigationGuard>
      </Suspense>
    </TransactionDraftProvider>
  );
}
