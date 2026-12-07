import type { ReactElement } from 'react';
import { Card } from '@shared/presentation/design-system/components/card/card';
import { formatCurrency } from '@shared/presentation/formatters/format-currency';
import type { TransactionReviewSummaryProps } from './transaction-review-summary-props.interface';
/**
 * Presenta los datos sin modificar el estado.
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * @param props - Resumen validado.
 * @returns Resumen visual.
 */
export function TransactionReviewSummary({ summary }: TransactionReviewSummaryProps): ReactElement {
  return (
    <div className="flex flex-col gap-4">
      <Card elevated>
        <p>Importe a transferir</p>
        <p className="text-3xl font-bold text-primary">
          {formatCurrency(summary.amountInCents, 'MXN')}
        </p>
        <p>Pesos mexicanos</p>
        <p>Destinatario</p>
        <p className="font-semibold break-words">{summary.recipient.name}</p>
        <p className="break-all text-sm text-muted">{summary.recipient.reference}</p>
      </Card>
      <Card>
        <h2 className="font-semibold">Resumen de la operación</h2>
        <dl className="flex flex-col gap-4">
          <div>
            <dt>Saldo disponible</dt>
            <dd>{formatCurrency(summary.balanceInCents, 'MXN')}</dd>
          </div>
          <div>
            <dt>Importe</dt>
            <dd className="text-danger">−{formatCurrency(summary.amountInCents, 'MXN')}</dd>
          </div>
          <div>
            <dt>Saldo estimado</dt>
            <dd>{formatCurrency(summary.remainingBalanceInCents, 'MXN')}</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
