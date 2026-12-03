import 'server-only';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import { GetFavoriteContactsUseCase } from '@modules/contacts/application/get-favorite-contacts/get-favorite-contacts.use-case';
import { ContactMapper } from '@modules/contacts/infrastructure/mappers/contact.mapper';
import { HttpContactRepository } from '@modules/contacts/infrastructure/repositories/http-contact.repository';

/**
 * Construye el caso de uso de consulta
 * de contactos favoritos.
 *
 * @returns Caso de uso configurado.
 */
export function getFavoriteContactsUseCase(): GetFavoriteContactsUseCase {
  return new GetFavoriteContactsUseCase(
    new HttpContactRepository(getServerHttpClient(), new ContactMapper())
  );
}
