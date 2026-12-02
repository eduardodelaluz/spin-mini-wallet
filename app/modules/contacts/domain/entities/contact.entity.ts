import type { ContactProps } from '../contracts/contact-props.interface';
import type { Result } from '@shared/domain/result/result.type';
import { DomainError } from '@shared/domain/errors/domain.error';
import { failure } from '@shared/domain/result/failure';
import { success } from '@shared/domain/result/success';

/**
 * Representa un destinatario registrado por un usuario.
 */
export class Contact {
  /**
   * Identificador del contacto.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly id: string;

  /**
   * Identificador del propietario del contacto.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly userId: string;

  /**
   * Nombre visible del contacto.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly name: string;

  /**
   * Referencia simulada del destinatario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly reference: string;

  /**
   * Indicador de contacto favorito.
   *
   * @remarks
   * - Tipo: `boolean`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly favorite: boolean;

  /**
   * Construye un contacto previamente validado.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param props - Propiedades de tipo `ContactProps`.
   */
  private constructor(props: ContactProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.name = props.name;
    this.reference = props.reference;
    this.favorite = props.favorite;

    Object.freeze(this);
  }

  /**
   * Crea un contacto válido.
   *
   * @remarks
   * Acceso: público y estático (`public static`).
   *
   * @param props - Información del destinatario.
   *
   * @returns Contacto válido o error de dominio.
   */
  public static create(props: ContactProps): Result<Contact, DomainError> {
    const id = props.id.trim();
    const userId = props.userId.trim();
    const name = props.name.trim();
    const reference = props.reference.trim();

    if (!id || !userId || !name || !reference) {
      return failure(
        new DomainError('INVALID_CONTACT', 'La información del destinatario está incompleta.')
      );
    }

    return success(
      new Contact({
        id,
        userId,
        name,
        reference,
        favorite: props.favorite,
      })
    );
  }
}
