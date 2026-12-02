import type { Contact } from '../../domain/entities/contact.entity';

/**
 * Define las operaciones necesarias para consultar
 * y registrar contactos.
 */
export interface ContactRepository {
  /**
   * Consulta los contactos favoritos de un usuario.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @param userId - Identificador del propietario.
   *
   * @returns Colección de contactos de solo lectura.
   */
  findFavorites(userId: string): Promise<ReadonlyArray<Contact>>;

  /**
   * Busca un contacto perteneciente a un usuario.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @param id - Identificador del contacto.
   * @param userId - Identificador del propietario.
   *
   * @returns Contacto encontrado o null.
   */
  findByIdAndUserId(id: string, userId: string): Promise<Contact | null>;

  /**
   * Registra un contacto validado.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @param contact - Entidad de tipo `Contact`.
   *
   * @returns Promesa que finaliza al persistir el contacto.
   */
  save(contact: Contact): Promise<void>;
}
