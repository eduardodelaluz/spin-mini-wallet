import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { redirect } from 'next/navigation';

import { TransactionReviewScreen } from '@composition/transactions/transaction-review-screen';
import { getConfirmationAvailability } from '@composition/transactions/get-confirmation-availability';
import { ConfirmationAvailabilityNotice } from '@composition/transactions/confirmation-availability-notice';
import { getPageSession } from '@composition/security/get-page-session';
import { getWalletUseCase } from '@composition/use-cases/get-wallet-use-case';
import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { Alert } from '@shared/presentation/design-system/components/alert/alert';

/**
 * Metadatos de la página de revisión.
 *
 * @remarks
 * Tipo: `Metadata`.
 *
 * Acceso: público mediante exportación del módulo.
 * Mutabilidad: referencia constante.
 */
export const metadata: Metadata = {
  title: 'Revisar transferencia',
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Presenta la revisión con el saldo de la sesión verificada.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * @returns Página de revisión.
 */
export default async function TransactionReviewPage(): Promise<ReactElement> {
  const session = await getPageSession();

  if (!session) {
    redirect(APPLICATION_ROUTES.login);
  }

  const walletResult = await getWalletUseCase().execute(session.userId);

  if (!walletResult.ok) {
    return (
      <Alert variant="danger" title="Saldo no disponible">
        No fue posible consultar tu saldo. Intenta nuevamente desde el inicio.
      </Alert>
    );
  }

  const availability = await getConfirmationAvailability(session.userId);
  if (availability.status !== 'available') {
    return <ConfirmationAvailabilityNotice availability={availability} />;
  }

  return (
    <section
      aria-labelledby="transaction-review-title"
      className="mx-auto flex w-full max-w-2xl flex-col gap-6"
    >
      <h1 id="transaction-review-title" className="text-2xl font-bold">
        Revisa tu transferencia
      </h1>

      <TransactionReviewScreen
        balanceInCents={walletResult.value.balance.cents}
        sessionId={session.id}
      />
    </section>
  );
}
