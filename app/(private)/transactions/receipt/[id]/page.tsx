import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { ReactElement } from 'react';

import { getPageSession } from '@composition/security/get-page-session';
import { getTransactionReceiptUseCase } from '@composition/use-cases/get-transaction-receipt-use-case';
import { getConfirmationAvailability } from '@composition/transactions/get-confirmation-availability';
import { AcknowledgeReceiptButton } from '@composition/transactions/acknowledge-receipt-button';
import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { formatCurrency } from '@shared/presentation/formatters/format-currency';
import { Alert } from '@shared/presentation/design-system/components/alert/alert';

/**
 * Muestra el resultado confirmado al titular autenticado.
 *
 * @param props - Parámetros de la ruta del comprobante.
 * @returns Vista mínima de una transferencia confirmada.
 */
export default async function TransactionReceiptPage({
  params,
}: {
  /** Identificador del comprobante, resuelto por Next.js.
   * @remarks Tipo: `Promise<Readonly<Record<'id', string>>>`.
   * Acceso: público por contrato. Mutabilidad: solo lectura.
   */
  readonly params: Promise<Readonly<Record<'id', string>>>;
}): Promise<ReactElement> {
  const session = await getPageSession();
  if (!session) redirect(APPLICATION_ROUTES.login);

  const { id } = await params;
  const result = await getTransactionReceiptUseCase().execute({
    userId: session.userId,
    transactionId: id,
  });
  if (!result.ok) {
    if (result.error.code === 'NOT_FOUND' || result.error.code === 'INVALID_INPUT') notFound();
    return (
      <Alert title="Comprobante no disponible" variant="warning">
        Intenta volver a consultarlo.
      </Alert>
    );
  }

  const receipt = result.value;
  const availability = await getConfirmationAvailability(session.userId);
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-4">
      <h1 className="text-2xl font-bold">Transferencia confirmada</h1>
      <p>Destinatario {receipt.recipientName}</p>
      <p>Importe {formatCurrency(receipt.amountInCents, receipt.currency)}</p>
      {availability.status === 'confirmed' && availability.transactionId === id ? (
        <AcknowledgeReceiptButton transactionId={id} sessionId={session.id} />
      ) : (
        <Link href={APPLICATION_ROUTES.home}>Volver a Inicio</Link>
      )}
    </section>
  );
}
