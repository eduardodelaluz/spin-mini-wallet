import type { ReactElement } from 'react';

import { Alert } from '@shared/presentation/design-system/components/alert/alert';
import { PageContainer } from '@shared/presentation/design-system/layouts/page-container/page-container';
import type { HomeViewModel } from '../../contracts/home-view-model.interface';
import { BalanceCard } from '../balance-card/balance-card';
import { MovementList } from '../movement-list/movement-list';
import { HomeRetryButton } from '../home-retry-button/home-retry-button';
import { NewTransactionLink } from '@modules/wallet/presentation/home/components/new-transaction-link/new-transaction-link';

/**
 * Organiza la información financiera de Home.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Presenta los estados de Wallet y movimientos
 * de manera independiente.
 *
 * No ejecuta solicitudes HTTP ni contiene
 * reglas de negocio.
 *
 * @param model - Información de presentación.
 * @returns Vista principal de Wallet.
 */
export function HomeView(model: HomeViewModel): ReactElement {
  return (
    <PageContainer className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">Hola, {model.userName}</h1>

        <p className="text-sm text-muted">Consulta y administra tu dinero.</p>
      </header>

      {model.wallet.status === 'success' ? (
        <BalanceCard wallet={model.wallet.data} />
      ) : (
        <Alert variant="danger" title="Saldo no disponible" action={<HomeRetryButton />}>
          No fue posible consultar tu saldo.
        </Alert>
      )}

      {model.wallet.status === 'success' && <NewTransactionLink />}

      {model.movements.status === 'success' ? (
        <MovementList movements={model.movements.data} />
      ) : (
        <Alert variant="danger" title="Movimientos no disponibles" action={<HomeRetryButton />}>
          No fue posible recuperar tus movimientos.
        </Alert>
      )}
    </PageContainer>
  );
}
