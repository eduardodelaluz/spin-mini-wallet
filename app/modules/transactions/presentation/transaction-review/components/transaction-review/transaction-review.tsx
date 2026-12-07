'use client';
import type { ReactElement } from 'react';
import Link from 'next/link';
import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { Alert } from '@shared/presentation/design-system/components/alert/alert';
import { Button } from '@shared/presentation/design-system/components/button/button';
import { LoadingState } from '@shared/presentation/design-system/components/loading-state/loading-state';
import type { TransactionReviewProps } from '../../contracts/transaction-review-props.interface';
import { useTransactionReview } from '../../hooks/use-transaction-review';
import { TransactionReviewSummary } from '../transaction-review-summary/transaction-review-summary';
/**
 * Presenta la revisión sin ejecutar la transferencia.
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * @param props - Saldo y puerto de contactos.
 * @returns Pantalla de revisión.
 */
export function TransactionReview({
  balanceInCents,
  gateway,
}: TransactionReviewProps): ReactElement {
  const controller = useTransactionReview(balanceInCents, gateway);
  const { state } = controller;
  if (state.status === 'empty')
    return (
      <Alert
        variant="warning"
        title="No existe una transferencia para revisar"
        action={<Link href={APPLICATION_ROUTES.newTransaction}>Nueva transferencia</Link>}
      >
        Completa los datos de la transferencia.
      </Alert>
    );
  if (state.status === 'locked')
    return (
      <Alert variant="warning" title="Transferencia en procesamiento">
        No es posible modificar esta operación.
      </Alert>
    );
  return (
    <div className="flex flex-col gap-4">
      {state.status === 'loading' && <LoadingState message="Consultando destinatario..." />}
      {state.status === 'error' && (
        <Alert
          variant="danger"
          title="No fue posible consultar el destinatario"
          action={
            <Button loading={controller.isFetching} onClick={controller.retry}>
              Reintentar
            </Button>
          }
        >
          Intenta nuevamente.
        </Alert>
      )}
      {state.status === 'invalid' && (
        <Alert variant="warning" title="Revisa los datos de la transferencia">
          {state.message}
        </Alert>
      )}
      {state.status === 'ready' && (
        <>
          <TransactionReviewSummary summary={state.summary} />
          <Alert variant="info" title="Transferencia pendiente de confirmación">
            Tu dinero no se descontará hasta que confirmes la transferencia.
          </Alert>
          <Button fullWidth disabled>
            Confirmar transferencia
          </Button>
        </>
      )}
      <Button variant="outline" onClick={controller.edit}>
        Editar transferencia
      </Button>
      <Button variant="ghost" onClick={controller.cancel}>
        Cancelar transferencia
      </Button>
    </div>
  );
}
