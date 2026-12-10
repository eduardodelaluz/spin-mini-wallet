'use client';
import type { ReactElement } from 'react';
import Link from 'next/link';
import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { Alert } from '@shared/presentation/design-system/components/alert/alert';
import { Button } from '@shared/presentation/design-system/components/button/button';
import { LoadingState } from '@shared/presentation/design-system/components/loading-state/loading-state';
import type { TransactionConfirmationController } from '../../contracts/transaction-confirmation-controller.interface';
import type { TransactionReviewSummary as ReviewSummary } from '../../contracts/transaction-review-summary.interface';
import type { TransactionReviewProps } from '../../contracts/transaction-review-props.interface';
import { useTransactionReview } from '../../hooks/use-transaction-review';
import { TransactionReviewSummary } from '../transaction-review-summary/transaction-review-summary';
/**
 * Presenta la decisión explícita del usuario para el resumen validado.
 *
 * @param summary - Datos del borrador revisado.
 * @param confirmation - Operaciones y evidencia de la confirmación.
 * @returns Resumen y control de confirmación.
 */
function renderConfirmation(
  summary: ReviewSummary,
  confirmation: TransactionConfirmationController | undefined
): ReactElement {
  return (
    <>
      <TransactionReviewSummary summary={summary} />
      <Alert variant="info" title="Transferencia pendiente de confirmación">
        Tu dinero no se descontará hasta que confirmes la transferencia.
      </Alert>
      {confirmation?.rejectionMessage && (
        <Alert variant="warning" title="Transferencia rechazada">
          {confirmation.rejectionMessage}
        </Alert>
      )}
      <Button fullWidth disabled={!confirmation?.canConfirm} onClick={confirmation?.confirm}>
        Confirmar transferencia
      </Button>
    </>
  );
}

/**
 * Presenta el resumen, la confirmación explícita y el comprobante disponible.
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * @param props - Saldo y puerto de contactos.
 * @returns Pantalla de revisión.
 */
export function TransactionReview({
  balanceInCents,
  gateway,
  confirmationGateway,
  sessionId,
}: TransactionReviewProps): ReactElement {
  const controller = useTransactionReview(balanceInCents, gateway, confirmationGateway, sessionId);
  const { state, confirmation } = controller;
  if (confirmation?.receiptId)
    return (
      <Alert
        variant="info"
        title="Transferencia confirmada"
        action={
          <Link href={`/transactions/receipt/${encodeURIComponent(confirmation.receiptId)}`}>
            Ver comprobante
          </Link>
        }
      >
        El comprobante está disponible.
      </Alert>
    );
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
        No es posible modificar esta operación. Consulta su estado desde Nueva transferencia si
        necesitas volver a revisar.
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
      {state.status === 'ready' && renderConfirmation(state.summary, confirmation)}
      <Button variant="outline" onClick={controller.edit}>
        Editar transferencia
      </Button>
      <Button variant="ghost" onClick={controller.cancel}>
        Cancelar transferencia
      </Button>
    </div>
  );
}
