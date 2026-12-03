import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import { HttpContactsGateway } from '@modules/contacts/infrastructure/http/browser/http-contacts.gateway';
import { getBrowserHttpClient } from '@composition/http/get-browser-http-client';

/**
 * Construye el adaptador de contactos para
 * su utilización desde el navegador.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Reutiliza la infraestructura HTTP existente.
 *
 * Debe invocarse durante la ejecución de una
 * operación cliente y no durante el renderizado
 * inicial de un Server Component.
 *
 * @returns Implementación del puerto de contactos.
 */
export function getContactsGateway(): ContactsGateway {
  return new HttpContactsGateway(getBrowserHttpClient());
}
