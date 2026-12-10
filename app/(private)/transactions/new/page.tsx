import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { getWalletUseCase } from '@composition/use-cases/get-wallet-use-case';
import { Alert } from '@shared/presentation/design-system/components/alert/alert';
import { NewTransactionScreen } from '@composition/transactions/new-transaction-screen';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';
import { getConfirmationAvailability } from '@composition/transactions/get-confirmation-availability';
import { ConfirmationAvailabilityNotice } from '@composition/transactions/confirmation-availability-notice';
import { getPageSession } from '@composition/security/get-page-session';
import { redirect } from 'next/navigation';
import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import type { Result } from '@shared/domain/result/result.type';
import type { Wallet } from '@modules/wallet/domain/entities/wallet.entity';
import type { OperationError } from '@shared/application/types/operation-error.type';

/**
 * Metadatos de la página de nueva transferencia.
 *
 * @remarks
 * Tipo: `Metadata`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura de la referencia.
 *
 * Proporciona información descriptiva de la página
 * y evita su indexación por motores de búsqueda.
 */
export const metadata: Metadata = {
  title: 'Nueva transferencia',
  description: 'Selecciona un destinatario para realizar una transferencia simulada.',
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Presenta el punto de entrada de la funcionalidad
 * de nueva transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Se ejecuta como Server Component de Next.js.
 *
 * La protección de navegación se hereda del layout
 * privado, siempre que este valide la sesión.
 *
 * Delega las interacciones del usuario a componentes
 * cliente mediante la raíz de composición.
 *
 * Durante las fases 7.2 y 7.3 integra temporalmente
 * RecipientSelectionPreview para validar la consulta,
 * selección y registro de destinatarios.
 *
 * @returns Página de nueva transferencia.
 */
export default async function NewTransactionPage(): Promise<ReactElement> {
  const session: Session | null = await getPageSession();

  if (!session) {
    redirect(APPLICATION_ROUTES.login);
  }

  const walletResult: Result<Wallet, OperationError> = await getWalletUseCase().execute(
    session.userId
  );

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
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">Nueva transferencia</h1>

      <NewTransactionScreen balanceInCents={walletResult.value.balance.cents} />
    </section>
  );
}
