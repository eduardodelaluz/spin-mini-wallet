'use client';

import { useId, type ReactElement } from 'react';
import { UserRound } from 'lucide-react';

import { EmptyState } from '@shared/presentation/design-system/components/empty-state/empty-state';
import type { FavoriteContactsProps } from './favorite-contacts-props.interface';
import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';

/**
 * Presenta una colección de destinatarios
 * mediante controles de selección accesibles.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * No realiza solicitudes HTTP ni administra
 * directamente el estado de la selección.
 *
 * @param props - Propiedades del selector.
 * @returns Selector de contactos favoritos.
 */
export function FavoriteContacts({
  contacts,
  value,
  onChange,
  disabled = false,
}: FavoriteContactsProps): ReactElement {
  const groupName = useId();

  if (contacts.length === 0) {
    return (
      <EmptyState
        title="Sin contactos favoritos"
        description="Registra un contacto para comenzar a enviar dinero."
      />
    );
  }

  return (
    <fieldset disabled={disabled} className="flex flex-col gap-3">
      <legend className="mb-3 font-semibold text-foreground">Contactos favoritos</legend>

      {contacts.map((contact: ContactSummary): ReactElement => (
        <label
          key={contact.id}
          className="flex cursor-pointer items-center gap-3 rounded-control border border-border bg-surface p-3 has-checked:border-primary has-checked:bg-primary-subtle has-disabled:cursor-not-allowed has-disabled:opacity-60"
        >
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-primary"
          >
            <UserRound className="size-5" />
          </span>

          <span className="flex min-w-0 flex-1 flex-col">
            <span className="break-words font-medium text-foreground">{contact.name}</span>

            <span className="break-all text-sm text-muted">{contact.reference}</span>
          </span>

          <input
            type="radio"
            name={groupName}
            value={contact.id}
            checked={value === contact.id}
            onChange={() => onChange(contact.id)}
            className="size-5 shrink-0 accent-primary"
          />
        </label>
      ))}
    </fieldset>
  );
}
