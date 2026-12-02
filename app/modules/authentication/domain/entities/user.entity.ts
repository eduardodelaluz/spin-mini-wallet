import type { UserProps } from '../contracts/user-props.interface';
import type { Result } from '@shared/domain/result/result.type';
import { DomainError } from '@shared/domain/errors/domain.error';
import { failure } from '@shared/domain/result/failure';
import { success } from '@shared/domain/result/success';

/**
 * Representa a un usuario identificado dentro
 * de Mini Wallet.
 */
export class User {
  /**
   * Identificador único del usuario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly id: string;

  /**
   * Nombre visible del usuario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly name: string;

  /**
   * Construye un usuario previamente validado.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param props - Propiedades de tipo `UserProps`.
   */
  private constructor(props: UserProps) {
    this.id = props.id;
    this.name = props.name;

    Object.freeze(this);
  }

  /**
   * Crea una entidad de usuario válida.
   *
   * @remarks
   * Acceso: público y estático (`public static`).
   *
   * @param props - Información del usuario.
   *
   * @returns Usuario válido o error de dominio.
   */
  public static create(props: UserProps): Result<User, DomainError> {
    const id = props.id.trim();
    const name = props.name.trim();

    if (!id || !name) {
      return failure(
        new DomainError('INVALID_USER', 'El identificador y el nombre son obligatorios.')
      );
    }

    return success(new User({ id, name }));
  }
}
