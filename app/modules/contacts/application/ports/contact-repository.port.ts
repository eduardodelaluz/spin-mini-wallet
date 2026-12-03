import type { Contact } from '../../domain/entities/contact.entity';

/**
 * Define las operaciones de persistencia
 * requeridas por el módulo de contactos.
 */
export interface ContactRepository {
  /**
   * Recupera los contactos favoritos del usuario.
   *
   * @param userId - Identificador del propietario.
   * @returns Colección de contactos favoritos.
   */
  findFavorites(userId: string): Promise<ReadonlyArray<Contact>>;

  /**
   * Recupera un contacto perteneciente al usuario.
   *
   * @param id - Identificador del contacto.
   * @param userId - Identificador del propietario.
   * @returns Contacto encontrado o null.
   */
  findByIdAndUserId(id: string, userId: string): Promise<Contact | null>;

  /**
   * Busca un contacto por referencia y propietario.
   *
   * @param reference - Referencia del destinatario.
   * @param userId - Identificador del propietario.
   * @returns Contacto encontrado o null.
   */
  findByReferenceAndUserId(reference: string, userId: string): Promise<Contact | null>;

  /**
   * Persiste un contacto nuevo.
   *
   * @param contact - Entidad de contacto.
   * @returns Promesa que finaliza al persistir.
   */
  save(contact: Contact): Promise<void>;
}
