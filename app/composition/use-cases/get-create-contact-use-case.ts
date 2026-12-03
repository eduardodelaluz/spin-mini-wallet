import 'server-only';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import { UuidGenerator } from '@shared/infrastructure/identity/uuid-generator';
import { CreateContactUseCase } from '@modules/contacts/application/create-contact/create-contact.use-case';
import { ContactMapper } from '@modules/contacts/infrastructure/mappers/contact.mapper';
import { HttpContactRepository } from '@modules/contacts/infrastructure/repositories/http-contact.repository';

/**
 * Construye el caso de uso de registro
 * de destinatarios.
 *
 * @returns Caso de uso configurado.
 */
export function getCreateContactUseCase(): CreateContactUseCase {
  return new CreateContactUseCase(
    new HttpContactRepository(getServerHttpClient(), new ContactMapper()),
    new UuidGenerator()
  );
}
