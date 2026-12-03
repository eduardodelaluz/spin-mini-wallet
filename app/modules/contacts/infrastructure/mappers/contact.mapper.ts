import type { Mapper } from '@shared/application/contracts/mapper.interface';
import { resolveDomainResult } from '@shared/infrastructure/mappers/resolve-domain-result';
import { Contact } from '@modules/contacts/domain/entities/contact.entity';
import type { ContactDto } from '../dto/contact.dto';

/**
 * Transforma contactos entre persistencia y dominio.
 */
export class ContactMapper implements Mapper<ContactDto, Contact> {
  /**
   * Reconstruye una entidad Contact.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param source - Datos previamente validados.
   * @returns Entidad de contacto.
   */
  public map(source: ContactDto): Contact {
    return resolveDomainResult(
      Contact.create({
        id: source.id,
        userId: source.userId,
        name: source.name,
        reference: source.reference,
        favorite: source.favorite,
      })
    );
  }

  /**
   * Transforma una entidad en un DTO de persistencia.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param contact - Entidad de contacto.
   * @returns Representación para persistencia.
   */
  public toDto(contact: Contact): ContactDto {
    return {
      id: contact.id,
      userId: contact.userId,
      name: contact.name,
      reference: contact.reference,
      favorite: contact.favorite,
    };
  }
}
