import 'server-only';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import type { GetTransactionReceiptInput } from '@modules/transactions/application/get-transaction-receipt/contracts/get-transaction-receipt-input.interface';
import type { TransactionReceipt } from '@modules/transactions/application/confirm-transaction/contracts/transaction-receipt.interface';
import { WalletOwnershipAdapter } from '@modules/transactions/infrastructure/adapters/wallet-ownership.adapter';
import { TransactionMapper } from '@modules/transactions/infrastructure/mappers/transaction.mapper';
import { HttpTransactionRepository } from '@modules/transactions/infrastructure/repositories/http-transaction.repository';
import { WalletMapper } from '@modules/wallet/infrastructure/mappers/wallet.mapper';
import { HttpWalletRepository } from '@modules/wallet/infrastructure/repositories/http-wallet.repository';
import type { UseCase } from '@shared/application/contracts/use-case.interface';
import { ApplicationError } from '@shared/application/errors/application.error';
import { normalizeOperationError } from '@shared/application/errors/normalize-operation-error';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { Result } from '@shared/domain/result/result.type';
import { failure } from '@shared/domain/result/failure';
import { success } from '@shared/domain/result/success';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';

/**
 * Construye el caso de uso encargado de recuperar
 * el comprobante de una transacción confirmada.
 *
 * @remarks
 * - Acceso: público mediante exportación del módulo.
 *
 * Reutiliza los repositorios, mappers y adaptadores
 * previamente definidos para resolver la cartera
 * autorizada y recuperar el comprobante.
 *
 * @returns Caso de uso configurado.
 */
export function getTransactionReceiptUseCase(): UseCase<
  GetTransactionReceiptInput,
  Result<TransactionReceipt, OperationError>
> {
  const httpClient: HttpClient = getServerHttpClient();
  const walletRepository = new HttpWalletRepository(httpClient, new WalletMapper());
  const transactionRepository = new HttpTransactionRepository(httpClient, new TransactionMapper());
  const walletOwnership = new WalletOwnershipAdapter(walletRepository);

  /**
   * Construye un resultado de comprobante no encontrado.
   *
   * @remarks
   * - Acceso: privado al ámbito de la función contenedora.
   *
   * Utiliza el mismo mensaje para recursos inexistentes
   * y recursos que no pertenecen al usuario autenticado.
   *
   * @returns Resultado fallido de la consulta.
   */
  function createNotFoundResult(): Result<TransactionReceipt, OperationError> {
    return failure(new ApplicationError('NOT_FOUND', 'No se encontró el comprobante solicitado.'));
  }

  /**
   * Recupera el comprobante de una transacción autorizada.
   *
   * @remarks
   * - Acceso: privado al ámbito de la función contenedora.
   *
   * @param input - Información requerida para la consulta.
   * @returns Comprobante encontrado o error de operación.
   */
  async function execute(
    input: GetTransactionReceiptInput
  ): Promise<Result<TransactionReceipt, OperationError>> {
    try {
      const walletId: string | null = await walletOwnership.findWalletId(input.userId);

      if (!walletId) {
        return createNotFoundResult();
      }

      const receipt: TransactionReceipt | null =
        await transactionRepository.findReceiptByIdAndWalletId(input.transactionId, walletId);

      if (!receipt) {
        return createNotFoundResult();
      }

      return success(receipt);
    } catch (error: unknown) {
      return failure(normalizeOperationError(error));
    }
  }

  return { execute };
}
