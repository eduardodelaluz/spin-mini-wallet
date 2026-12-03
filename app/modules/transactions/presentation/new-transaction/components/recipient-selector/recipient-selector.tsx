'use client';

import { useState, type ReactElement } from 'react';
import { UserPlus } from 'lucide-react';
import type { UseQueryResult } from '@tanstack/react-query';

import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
import { useFavoriteContacts } from '@modules/contacts/presentation/favorite-contacts/hooks/use-favorite-contacts';
import { FavoriteContacts } from '@modules/contacts/presentation/favorite-contacts/components/favorite-contacts/favorite-contacts';
import { CreateContactForm } from '@modules/contacts/presentation/create-contact/components/create-contact-form/create-contact-form';
import { Button } from '@shared/presentation/design-system/components/button/button';
import { Card } from '@shared/presentation/design-system/components/card/card';
import { Alert } from '@shared/presentation/design-system/components/alert/alert';
import { LoadingState } from '@shared/presentation/design-system/components/loading-state/loading-state';
import type { RecipientSelectorProps } from './recipient-selector-props.interface';

/**
 * Integra la consulta, selección y registro
 * de destinatarios para una transferencia.
 *
 * @param props - Propiedades del selector.
 * @returns Selector de destinatarios.
 */
export function RecipientSelector({
  gateway,
  value,
  onChange,
}: RecipientSelectorProps): ReactElement {
  const [isCreating, setIsCreating] = useState(false);

  const query: UseQueryResult<readonly ContactSummary[], Error> = useFavoriteContacts(gateway);

  /**
   * Selecciona el contacto recién registrado.
   *
   * @param contact - Contacto confirmado.
   */
  function handleCreated(contact: ContactSummary): void {
    onChange(contact.id);
    setIsCreating(false);
  }

  if (isCreating) {
    return (
      <Card>
        <CreateContactForm
          gateway={gateway}
          onCreated={handleCreated}
          onCancel={() => setIsCreating(false)}
        />
      </Card>
    );
  }

  if (query.isPending) {
    return <LoadingState message="Cargando contactos..." />;
  }

  if (query.isError) {
    return (
      <Alert
        variant="danger"
        title="No fue posible consultar los contactos"
        action={
          <Button
            variant="outline"
            loading={query.isFetching}
            onClick={(): void => {
              void query.refetch();
            }}
          >
            Reintentar
          </Button>
        }
      >
        Intenta recuperar nuevamente tus contactos.
      </Alert>
    );
  }

  return (
    <Card className="flex flex-col gap-4">
      <FavoriteContacts contacts={query.data} value={value} onChange={onChange} />

      <Button
        variant="outline"
        fullWidth
        startIcon={<UserPlus className="size-5" />}
        onClick={(): void => setIsCreating(true)}
      >
        Nuevo contacto
      </Button>
    </Card>
  );
}
