import type { User } from '../../domain/entities/user.entity';

/**
 * Define las operaciones necesarias para consultar
 * usuarios.
 */
export interface UserRepository {
  /**
   * Busca un usuario mediante su identificador.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @param id - Identificador de tipo `string`.
   *
   * @returns Promesa con el usuario encontrado
   * o null cuando no existe.
   */
  findById(id: string): Promise<User | null>;

  /**
   * Busca un usuario mediante un identificador
   * de inicio de sesión.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @param identifier - Teléfono o correo normalizado.
   *
   * @returns Promesa con el usuario o null.
   */
  findByIdentifier(identifier: string): Promise<User | null>;
}
