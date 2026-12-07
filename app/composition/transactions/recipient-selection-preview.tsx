'use client';

import { useState, type ReactElement } from 'react';

import { RecipientSelector } from '@modules/transactions/presentation/new-transaction/components/recipient-selector/recipient-selector';
import { CONTACTS_GATEWAY } from './contacts-gateway.constant';

/**
 * Composición temporal para validar
 * la selección y registro de destinatarios.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Será sustituida por la composición definitiva
 * del formulario de transferencia.
 *
 * @returns Vista de selección de destinatarios.
 */
export function RecipientSelectionPreview(): ReactElement {
  const [recipientId, setRecipientId] = useState('');

  return (
    <RecipientSelector gateway={CONTACTS_GATEWAY} value={recipientId} onChange={setRecipientId} />
  );
}
