import Joi from 'joi';

import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import type { HttpQueryValue } from '@shared/application/ports/http/http-query-value.type';
import { ApplicationError } from '@shared/application/errors/application.error';
import { validateDto } from '@shared/infrastructure/validation/validate-dto';
import { mapHttpError } from '@shared/infrastructure/http/errors/map-http-error';
import type { ContactRepository } from '@modules/contacts/application/ports/contact-repository.port';
import type { Contact } from '@modules/contacts/domain/entities/contact.entity';
import type { ContactDto } from '../dto/contact.dto';
import type { ContactMapper } from '../mappers/contact.mapper';
import { CONTACT_SCHEMA } from '../schemas/contact.schema';
import type { HttpResponse } from '@shared/application/ports/http/http-response.interface';

/**
 * Implementa la persistencia HTTP de contactos.
 */
export class HttpContactRepository implements ContactRepository {
  /**
   * Puerto de comunicación HTTP.
   *
   * @remarks
   * - Tipo: `HttpClient`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly httpClient: HttpClient;

  /**
   * Transformador de contactos.
   *
   * @remarks
   * - Tipo: `ContactMapper`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly mapper: ContactMapper;

  /**
   * Construye el repositorio.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param httpClient - Cliente HTTP.
   * @param mapper - Transformador de contactos.
   */
  public constructor(httpClient: HttpClient, mapper: ContactMapper) {
    this.httpClient = httpClient;
    this.mapper = mapper;
  }

  /**
   * Recupera los contactos favoritos.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param userId - Identificador del propietario.
   * @returns Contactos favoritos.
   */
  public async findFavorites(userId: string): Promise<ReadonlyArray<Contact>> {
    const contacts: readonly Contact[] = await this.findContacts({
      userId,
      favorite: true,
    });

    return contacts.filter(
      (contact: Contact): boolean => contact.userId === userId && contact.favorite
    );
  }

  /**
   * Recupera un contacto por identificador.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param id - Identificador del contacto.
   * @param userId - Identificador del propietario.
   * @returns Contacto encontrado o null.
   */
  public async findByIdAndUserId(id: string, userId: string): Promise<Contact | null> {
    const contacts: readonly Contact[] = await this.findContacts({
      id,
      userId,
    });

    return this.resolveContact(
      contacts.filter((contact: Contact): boolean => contact.id === id && contact.userId === userId)
    );
  }

  /**
   * Recupera un contacto por referencia.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param reference - Referencia del destinatario.
   * @param userId - Identificador del propietario.
   * @returns Contacto encontrado o null.
   */
  public async findByReferenceAndUserId(
    reference: string,
    userId: string
  ): Promise<Contact | null> {
    const contacts: readonly Contact[] = await this.findContacts({
      reference,
      userId,
    });

    return this.resolveContact(
      contacts.filter(
        (contact: Contact): boolean => contact.reference === reference && contact.userId === userId
      )
    );
  }

  /**
   * Persiste un contacto nuevo.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * No permite reintentos automáticos de escritura.
   *
   * @param contact - Entidad de contacto.
   * @returns Promesa que finaliza al persistir.
   */
  public async save(contact: Contact): Promise<void> {
    try {
      const dto: ContactDto = this.mapper.toDto(contact);
      const response: HttpResponse<unknown> = await this.httpClient.post<unknown, ContactDto>(
        '/contacts',
        dto,
        {
          skipRetry: true,
        }
      );
      const saved: ContactDto = validateDto(CONTACT_SCHEMA, response.data);

      if (saved.id !== dto.id || saved.userId !== dto.userId || saved.reference !== dto.reference) {
        throw new ApplicationError('INVALID_RESPONSE', 'El contacto persistido no corresponde.');
      }
    } catch (error) {
      throw mapHttpError(error);
    }
  }

  /**
   * Recupera contactos mediante filtros.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param params - Filtros de consulta.
   * @returns Contactos reconstruidos.
   */
  private async findContacts(
    params: Readonly<Record<string, HttpQueryValue>>
  ): Promise<ReadonlyArray<Contact>> {
    try {
      const response: HttpResponse<unknown> = await this.httpClient.get<unknown>('/contacts', {
        params,
      });
      const contacts: ContactDto[] = validateDto<ContactDto[]>(
        Joi.array<ContactDto[]>().items(CONTACT_SCHEMA.optional()).required(),
        response.data
      );

      return contacts.map((contact: ContactDto): Contact => this.mapper.map(contact));
    } catch (error) {
      throw mapHttpError(error);
    }
  }

  /**
   * Resuelve una búsqueda de contacto único.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param contacts - Contactos encontrados.
   * @returns Contacto encontrado o null.
   */
  private resolveContact(contacts: ReadonlyArray<Contact>): Contact | null {
    if (contacts.length > 1) {
      throw new ApplicationError('INVALID_RESPONSE', 'Existen contactos duplicados.');
    }

    return contacts[0] ?? null;
  }
}
