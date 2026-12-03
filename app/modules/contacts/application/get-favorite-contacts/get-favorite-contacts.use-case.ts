import type { UseCase } from '@shared/application/contracts/use-case.interface';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { Result } from '@shared/domain/result/result.type';
import { success } from '@shared/domain/result/success';
import { failure } from '@shared/domain/result/failure';
import { normalizeOperationError } from '@shared/application/errors/normalize-operation-error';
import type { Contact } from '../../domain/entities/contact.entity';
import type { ContactRepository } from '../ports/contact-repository.port';

/**
 * Recupera los destinatarios favoritos
 * del usuario autenticado.
 */
export class GetFavoriteContactsUseCase implements UseCase<
  string,
  Result<ReadonlyArray<Contact>, OperationError>
> {
  /**
   * Puerto de acceso a contactos.
   *
   * @remarks
   * - Tipo: `ContactRepository`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly repository: ContactRepository;

  /**
   * Construye el caso de uso.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param repository - Repositorio de contactos.
   */
  public constructor(repository: ContactRepository) {
    this.repository = repository;
  }

  /**
   * Recupera los contactos favoritos.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * Una colección vacía representa un resultado
   * exitoso sin contactos registrados.
   *
   * @param userId - Identificador del propietario.
   * @returns Contactos favoritos o error.
   */
  public async execute(userId: string): Promise<Result<ReadonlyArray<Contact>, OperationError>> {
    try {
      return success(await this.repository.findFavorites(userId));
    } catch (error) {
      return failure(normalizeOperationError(error));
    }
  }
}
