import type { UseCase } from '@shared/application/contracts/use-case.interface';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { Result } from '@shared/domain/result/result.type';
import { success } from '@shared/domain/result/success';
import { failure } from '@shared/domain/result/failure';
import { ApplicationError } from '@shared/application/errors/application.error';
import { normalizeOperationError } from '@shared/application/errors/normalize-operation-error';
import type { User } from '../../domain/entities/user.entity';
import type { UserRepository } from '../ports/user-repository.port';
import { normalizeLoginIdentifier } from './normalize-login-identifier';
import { isValidLoginIdentifier } from './is-valid-login-identifier';

/**
 * Ejecuta el inicio de sesión simulado.
 *
 * @remarks
 * No implementa autenticación real ni administra
 * cookies o sesiones HTTP.
 */
export class LoginUseCase implements UseCase<string, Result<User, OperationError>> {
  /**
   * Puerto de acceso a usuarios.
   *
   * @remarks
   * - Tipo: `UserRepository`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly repository: UserRepository;

  /**
   * Construye el caso de uso.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param repository - Repositorio de usuarios.
   */
  public constructor(repository: UserRepository) {
    this.repository = repository;
  }

  /**
   * Valida el identificador y recupera al usuario.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param input - Email o teléfono.
   * @returns Usuario o error de operación.
   */
  public async execute(input: string): Promise<Result<User, OperationError>> {
    const identifier = normalizeLoginIdentifier(input);

    if (!isValidLoginIdentifier(identifier)) {
      return failure(new ApplicationError('INVALID_INPUT', 'Ingresa un correo o teléfono válido.'));
    }

    try {
      const user: User | null = await this.repository.findByIdentifier(identifier);

      if (!user) {
        return failure(new ApplicationError('UNAUTHORIZED', 'No fue posible iniciar sesión.'));
      }

      return success(user);
    } catch (error) {
      return failure(normalizeOperationError(error));
    }
  }
}
