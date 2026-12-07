'use client';

import type { ReactElement } from 'react';

import type { NewTransactionScreenProps } from '@modules/transactions/presentation/new-transaction/contracts/new-transaction-screen-props.interface';
import { NewTransactionForm } from '@modules/transactions/presentation/new-transaction/components/new-transaction-form/new-transaction-form';
import { parseAmountToCents } from '@modules/transactions/presentation/new-transaction/utilities/parse-amount-to-cents';
import { RecipientSelector } from '@modules/transactions/presentation/new-transaction/components/recipient-selector/recipient-selector';
import { CONTACTS_GATEWAY } from './contacts-gateway.constant';

/*
 * Reutilizar las importaciones reales del parser
 * monetario y del selector de contactos.
 *
 * Reutilizar la construcción del gateway presente
 * en recipient-selection-preview.tsx.
 */

/**
 * Integra las dependencias cliente necesarias
 * para construir una nueva transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * @param props - Datos recibidos desde el servidor.
 * @returns Pantalla de nueva transferencia.
 */
export function NewTransactionScreen({ balanceInCents }: NewTransactionScreenProps): ReactElement {
  return (
    <NewTransactionForm
      balanceInCents={balanceInCents}
      parseAmount={parseAmountToCents}
      renderRecipientSelector={(
        recipientId: string,
        onSelect: (recipientId: string) => void
      ): ReactElement => (
        <RecipientSelector gateway={CONTACTS_GATEWAY} value={recipientId} onChange={onSelect} />
      )}
    />
  );
}
