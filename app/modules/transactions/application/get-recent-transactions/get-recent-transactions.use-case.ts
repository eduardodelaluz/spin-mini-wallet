import type { UseCase } from '@shared/application/contracts/use-case.interface';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { Result } from '@shared/domain/result/result.type';
import { success } from '@shared/domain/result/success';
import { failure } from '@shared/domain/result/failure';
import { ApplicationError } from '@shared/application/errors/application.error';
import { normalizeOperationError } from '@shared/application/errors/normalize-operation-error';
import type { Transaction } from '../../domain/entities/transaction.entity';
import type { TransactionRepository } from '../ports/transaction-repository.port';
import type { WalletOwnershipPort } from '../ports/wallet-ownership.port';
import type { GetRecentTransactionsInput } from './contracts/get-recent-transactions-input.interface';

/**
 * Recupera los movimientos recientes
 * de la cartera perteneciente al usuario.
 */
export class GetRecentTransactionsUseCase implements UseCase<
  GetRecentTransactionsInput,
  Result<ReadonlyArray<Transaction>, OperationError>
> {
  /**
   * Puerto de acceso a movimientos.
   *
   * @remarks
   * - Tipo: `TransactionRepository`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly repository: TransactionRepository;

  /**
   * Puerto de resolución de propiedad.
   *
   * @remarks
   * - Tipo: `WalletOwnershipPort`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly ownership: WalletOwnershipPort;

  /**
   * Construye el caso de uso.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param repository - Repositorio de movimientos.
   * @param ownership - Puerto de propiedad.
   */
  public constructor(repository: TransactionRepository, ownership: WalletOwnershipPort) {
    this.repository = repository;
    this.ownership = ownership;
  }

  /**
   * Recupera movimientos del usuario.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param input - Parámetros de consulta.
   * @returns Movimientos recientes o error.
   */
  public async execute(
    input: GetRecentTransactionsInput
  ): Promise<Result<ReadonlyArray<Transaction>, OperationError>> {
    if (!Number.isSafeInteger(input.limit) || input.limit < 1 || input.limit > 100) {
      return failure(
        new ApplicationError('INVALID_INPUT', 'El límite de movimientos no es válido.')
      );
    }

    try {
      const walletId: string | null = await this.ownership.findWalletId(input.userId);

      if (!walletId) {
        return failure(new ApplicationError('NOT_FOUND', 'No se encontró la cartera.'));
      }

      return success(await this.repository.findRecent(walletId, input.limit));
    } catch (error) {
      return failure(normalizeOperationError(error));
    }
  }
}
