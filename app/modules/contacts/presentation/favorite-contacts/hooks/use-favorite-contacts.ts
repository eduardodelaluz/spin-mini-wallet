'use client';

import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import { CONTACTS_QUERY_KEYS } from '../../shared/constants/contacts-query-keys.constant';

/**
 * Administra la consulta de contactos favoritos.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Delega la comunicación HTTP al puerto recibido.
 *
 * Aprovecha los mecanismos de caché, cancelación
 * y estados asincrónicos de TanStack Query.
 *
 * @param gateway - Puerto de acceso a contactos.
 * @param enabled - Indica si la consulta puede ejecutarse automáticamente.
 * @returns Estado de la consulta.
 */
export function useFavoriteContacts(
  gateway: ContactsGateway,
  enabled = true
): UseQueryResult<readonly ContactSummary[], Error> {
  return useQuery({
    queryKey: CONTACTS_QUERY_KEYS.favorites,
    enabled,
    queryFn: ({ signal }): Promise<readonly ContactSummary[]> => gateway.findFavorites(signal),
    staleTime: 30_000,
    retry: false,
  });
}
