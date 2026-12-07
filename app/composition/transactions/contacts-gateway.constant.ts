import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
import { getContactsGateway } from '@composition/contacts/get-contacts-gateway';
import type { RegisterContactInput } from '@modules/contacts/application/contracts/register-contact-input.interface';

/**
 * Instancia del gateway utilizado para consultar
 * y registrar contactos desde el navegador.
 *
 * @remarks
 * Tipo: `ContactsGateway`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * La instancia se comparte entre los componentes
 * que requieren funcionalidades de contactos.
 *
 * La comunicación se realiza mediante el BFF,
 * sin exponer directamente el servidor de datos.
 */
export const CONTACTS_GATEWAY: ContactsGateway = {
  findFavorites: (signal: AbortSignal | undefined): Promise<readonly ContactSummary[]> =>
    getContactsGateway().findFavorites(signal),
  create: (input: RegisterContactInput): Promise<ContactSummary> =>
    getContactsGateway().create(input),
};
