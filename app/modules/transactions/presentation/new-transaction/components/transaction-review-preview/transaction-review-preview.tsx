'use client';

import type { ReactElement } from 'react';
import Link from 'next/link';

import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { Card } from '@shared/presentation/design-system/components/card/card';
import { Alert } from '@shared/presentation/design-system/components/alert/alert';
import { Button } from '@shared/presentation/design-system/components/button/button';
import { formatCurrency } from '@shared/presentation/formatters/format-currency';
import { useTransactionDraftStore } from '../../../transaction-draft/hooks/use-transaction-draft-store';
import { selectTransactionDraft } from '../../../transaction-draft/selectors/select-transaction-draft';
import { selectTransactionDraftStatus } from '../../../transaction-draft/selectors/select-transaction-draft-status';
import type { TransactionDraft } from '@modules/transactions/presentation/transaction-draft/contracts/transaction-draft.interface';
import type { TransactionDraftStatus } from '@modules/transactions/presentation/transaction-draft/types/transaction-draft-status.type';

/**
 * Presenta una vista temporal del borrador
 * de transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Permite comprobar la conservación del estado
 * durante la navegación.
 *
 * No ejecuta transferencias.
 *
 * @returns Vista preliminar de revisión.
 */
export function TransactionReviewPreview(): ReactElement {
  const draft: TransactionDraft | null = useTransactionDraftStore(selectTransactionDraft);
  const status: TransactionDraftStatus = useTransactionDraftStore(selectTransactionDraftStatus);

  if (draft === null) {
    return (
      <Alert
        variant="info"
        title="No existe una transferencia"
        action={
          <Link href={APPLICATION_ROUTES.newTransaction} className="font-medium underline">
            Iniciar transferencia
          </Link>
        }
      >
        Captura un importe y selecciona un destinatario para continuar.
      </Alert>
    );
  }

  if (status !== 'draft') {
    return (
      <Alert variant="warning" title="Transferencia pendiente">
        La operación debe resolverse antes de continuar.
      </Alert>
    );
  }

  return (
    <Card className="flex flex-col gap-5">
      <div className="text-center">
        <p className="text-sm text-muted">Importe a enviar</p>

        <p className="text-3xl font-bold text-primary">
          {formatCurrency(draft.amountInCents, 'MXN')}
        </p>
      </div>

      <div className="border-t border-border pt-4">
        <p className="text-sm text-muted">Identificador del destinatario</p>

        <p className="font-medium">{draft.recipientId}</p>
      </div>

      <Button type="button" disabled fullWidth>
        Confirmar transferencia
      </Button>

      <Link
        href={APPLICATION_ROUTES.newTransaction}
        className="text-center font-medium text-primary underline"
      >
        Editar transferencia
      </Link>
    </Card>
  );
}
