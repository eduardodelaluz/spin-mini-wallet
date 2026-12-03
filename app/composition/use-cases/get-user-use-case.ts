import 'server-only';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import type { User } from '@modules/authentication/domain/entities/user.entity';
import { UserMapper } from '@modules/authentication/infrastructure/mappers/user.mapper';
import { HttpUserRepository } from '@modules/authentication/infrastructure/repositories/http-user.repository';
import type { UseCase } from '@shared/application/contracts/use-case.interface';
import { ApplicationError } from '@shared/application/errors/application.error';
import { normalizeOperationError } from '@shared/application/errors/normalize-operation-error';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { Result } from '@shared/domain/result/result.type';
import { failure } from '@shared/domain/result/failure';
import { success } from '@shared/domain/result/success';

/**
 * Construye el caso de uso encargado de recuperar
 * la información de un usuario.
 *
 * @remarks
 * - Acceso: público mediante exportación del módulo.
 *
 * Utiliza el repositorio HTTP y el mapper de usuarios
 * definidos previamente en el módulo de autenticación.
 *
 * El identificador debe proceder de una sesión validada
 * por el servidor.
 *
 * @returns Caso de uso configurado para consultar usuarios.
 */
export function getUserUseCase(): UseCase<string, Result<User, OperationError>> {
  const repository = new HttpUserRepository(getServerHttpClient(), new UserMapper());

  /**
   * Recupera la información del usuario solicitado.
   *
   * @remarks
   * - Acceso: privado al ámbito de la función contenedora.
   *
   * @param userId - Identificador único del usuario.
   * @returns Usuario encontrado o error de operación.
   */
  async function execute(userId: string): Promise<Result<User, OperationError>> {
    try {
      const user: User | null = await repository.findById(userId);

      if (!user) {
        return failure(new ApplicationError('NOT_FOUND', 'No se encontró el usuario solicitado.'));
      }

      return success(user);
    } catch (error: unknown) {
      return failure(normalizeOperationError(error));
    }
  }

  return { execute };
}
