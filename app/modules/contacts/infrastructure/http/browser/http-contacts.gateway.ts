import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
import type { RegisterContactInput } from '@modules/contacts/application/contracts/register-contact-input.interface';
import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { validateDto } from '@shared/infrastructure/validation/validate-dto';
import { CONTACT_SUMMARY_SCHEMA } from './schemas/contact-summary.schema';
import type { HttpResponse } from '@shared/application/ports/http/http-response.interface';
import type { ContactResponse } from './contracts/contact-response.interface';
import type { FavoriteContactsResponse } from './contracts/favorite-contacts-response.interface';
import { FAVORITE_CONTACTS_RESPONSE_SCHEMA } from './schemas/favorite-contacts.schema';

/**
 * Adaptador HTTP para consumir las operaciones
 * de contactos expuestas por el BFF.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * No administra sesiones, componentes React
 * ni estados de presentación.
 */
export class HttpContactsGateway implements ContactsGateway {
  /**
   * Cliente HTTP utilizado por el adaptador.
   *
   * @remarks
   * Tipo: `HttpClient`.
   *
   * Acceso: privado (`private`).
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  private readonly httpClient: HttpClient;

  /**
   * Construye el adaptador de contactos.
   *
   * @param httpClient - Implementación del puerto HTTP.
   */
  public constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  /**
   * Recupera los contactos favoritos.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * Valida la respuesta antes de entregarla
   * a los consumidores.
   *
   * @param signal - Señal opcional de cancelación.
   * @returns Colección de contactos favoritos.
   */
  public async findFavorites(signal?: AbortSignal): Promise<readonly ContactSummary[]> {
    const options = signal ? { signal } : {};
    const response: HttpResponse<FavoriteContactsResponse> =
      await this.httpClient.get<FavoriteContactsResponse>('/contacts', options);

    const payload = validateDto(FAVORITE_CONTACTS_RESPONSE_SCHEMA, response.data);

    return Object.freeze(
      payload.data.map((contact: ContactResponse) =>
        Object.freeze({
          id: contact.id,
          name: contact.name,
          reference: contact.reference,
          favorite: contact.favorite,
        })
      )
    );
  }

  /**
   * Registra un nuevo contacto.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * Deshabilita los reintentos automáticos
   * para evitar repetir operaciones de escritura.
   *
   * @param input - Información del destinatario.
   * @returns Contacto registrado.
   */
  public async create(input: RegisterContactInput): Promise<ContactSummary> {
    const response: HttpResponse<ContactSummary> = await this.httpClient.post<
      ContactSummary,
      RegisterContactInput
    >('/contacts', input, {
      skipRetry: true,
    });

    return validateDto<ContactSummary>(CONTACT_SUMMARY_SCHEMA, response.data);
  }
}
