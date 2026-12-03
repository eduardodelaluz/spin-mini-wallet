import type { UseCase } from '@shared/application/contracts/use-case.interface';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { Result } from '@shared/domain/result/result.type';
import { success } from '@shared/domain/result/success';
import { failure } from '@shared/domain/result/failure';
import { ApplicationError } from '@shared/application/errors/application.error';
import { normalizeOperationError } from '@shared/application/errors/normalize-operation-error';
import type { Wallet } from '../../domain/entities/wallet.entity';
import type { WalletRepository } from '../ports/wallet-repository.port';

/**
 * Recupera la cartera del usuario autenticado.
 */
export class GetWalletUseCase implements UseCase<string, Result<Wallet, OperationError>> {
  /**
   * Puerto de acceso a carteras.
   *
   * @remarks
   * - Tipo: `WalletRepository`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly repository: WalletRepository;

  /**
   * Construye el caso de uso.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param repository - Repositorio de carteras.
   */
  public constructor(repository: WalletRepository) {
    this.repository = repository;
  }

  /**
   * Recupera la cartera asociada con el usuario.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * El identificador deberá obtenerse de la
   * sesión del servidor, no del cuerpo HTTP.
   *
   * @param userId - Identificador del usuario.
   * @returns Cartera o error de operación.
   */
  public async execute(userId: string): Promise<Result<Wallet, OperationError>> {
    try {
      const wallet: Wallet | null = await this.repository.findByUserId(userId);

      if (!wallet) {
        return failure(new ApplicationError('NOT_FOUND', 'No se encontró la cartera.'));
      }

      return success(wallet);
    } catch (error) {
      return failure(normalizeOperationError(error));
    }
  }
}
