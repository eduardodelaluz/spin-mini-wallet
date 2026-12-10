'use client';
import type { ReactElement } from 'react';
import type { TransactionReviewScreenProps } from '@modules/transactions/presentation/transaction-review/contracts/transaction-review-screen-props.interface';
import { TransactionReview } from '@modules/transactions/presentation/transaction-review/components/transaction-review/transaction-review';
import { CONFIRMATION_GATEWAY } from './confirmation-gateway.constant';
import { CONTACTS_GATEWAY } from './contacts-gateway.constant';
/**
 * Conecta el puerto existente con la pantalla.
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * @param props - Saldo serializable.
 * @returns Pantalla configurada.
 */
export function TransactionReviewScreen({
  balanceInCents,
  sessionId,
}: TransactionReviewScreenProps): ReactElement {
  return (
    <TransactionReview
      balanceInCents={balanceInCents}
      gateway={CONTACTS_GATEWAY}
      {...(sessionId ? { sessionId, confirmationGateway: CONFIRMATION_GATEWAY } : {})}
    />
  );
}
