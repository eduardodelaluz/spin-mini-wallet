'use client';

import { useState, type ReactElement } from 'react';

import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import { RecipientSelector } from '@modules/transactions/presentation/new-transaction/components/recipient-selector/recipient-selector';
import { getContactsGateway } from '@composition/contacts/get-contacts-gateway';
import type { ContactSummary } from '@/app/modules/contacts/application/contracts/contact-summary.interface';
import type { RegisterContactInput } from '@modules/contacts/application/contracts/register-contact-input.interface';

/**
 * Adaptador diferido para acceder a contactos
 * exclusivamente durante operaciones cliente.
 *
 * @remarks
 * Tipo: `ContactsGateway`.
 *
 * Acceso: privado al módulo, sin exportación.
 *
 * Mutabilidad: solo lectura de la referencia.
 */
const CONTACTS_GATEWAY: ContactsGateway = {
  findFavorites: (signal: AbortSignal | undefined): Promise<readonly ContactSummary[]> =>
    getContactsGateway().findFavorites(signal),
  create: (input: RegisterContactInput): Promise<ContactSummary> =>
    getContactsGateway().create(input),
};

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
