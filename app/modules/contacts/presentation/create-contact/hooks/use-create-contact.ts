'use client';

import {
  useMutation,
  useQueryClient,
  type UseMutationResult,
  type QueryClient,
} from '@tanstack/react-query';

import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
import type { RegisterContactInput } from '@modules/contacts/application/contracts/register-contact-input.interface';
import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import { CONTACTS_QUERY_KEYS } from '../../shared/constants/contacts-query-keys.constant';

/**
 * Administra el registro de nuevos contactos.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Actualiza la caché después de recibir una
 * respuesta exitosa del servidor.
 *
 * No realiza actualizaciones optimistas
 * ni reintentos automáticos.
 *
 * @param gateway - Puerto de acceso a contactos.
 * @returns Estado de la mutación.
 */
export function useCreateContact(
  gateway: ContactsGateway
): UseMutationResult<ContactSummary, Error, RegisterContactInput> {
  const queryClient: QueryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RegisterContactInput): Promise<ContactSummary> => gateway.create(input),
    retry: false,
    gcTime: 0,
    onSuccess: async (contact: ContactSummary): Promise<void> => {
      await queryClient.cancelQueries({
        queryKey: CONTACTS_QUERY_KEYS.favorites,
      });

      if (contact.favorite) {
        queryClient.setQueryData<readonly ContactSummary[]>(
          CONTACTS_QUERY_KEYS.favorites,
          (previous): ContactSummary[] => [
            ...(previous ?? []).filter((item: ContactSummary): boolean => item.id !== contact.id),
            contact,
          ]
        );
      }

      await queryClient.invalidateQueries({
        queryKey: CONTACTS_QUERY_KEYS.favorites,
      });
    },
  });
}
