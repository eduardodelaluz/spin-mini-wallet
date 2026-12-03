import type { ContactSummary } from '../contracts/contact-summary.interface';
import type { RegisterContactInput } from '../contracts/register-contact-input.interface';

/**
 * Define las operaciones de contactos disponibles
 * para los consumidores del BFF.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Permite sustituir la implementación HTTP
 * sin modificar los componentes consumidores.
 */
export interface ContactsGateway {
  /**
   * Recupera los contactos favoritos del usuario.
   *
   * @param signal - Señal opcional de cancelación.
   * @returns Colección de contactos favoritos.
   */
  findFavorites(signal?: AbortSignal): Promise<readonly ContactSummary[]>;

  /**
   * Registra un nuevo destinatario.
   *
   * @param input - Información del contacto.
   * @returns Contacto registrado.
   */
  create(input: RegisterContactInput): Promise<ContactSummary>;
}
