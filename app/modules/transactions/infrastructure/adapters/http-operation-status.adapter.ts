import 'server-only';

import type { OperationStatusPort } from '../../application/ports/operation-status.port';
import type { OperationStatus } from '../../application/get-operation-status/contracts/operation-status.type';
import type { GetOperationStatusInput } from '../../application/get-operation-status/contracts/get-operation-status-input.interface';
import type { HttpWalletAggregateRepository } from '../repositories/http-wallet-aggregate.repository';
import { createTransactionReceipt } from '../utilities/create-transaction-receipt';
import { ApplicationError } from '@shared/application/errors/application.error';
import type { WalletAggregateDto } from '@modules/transactions/infrastructure/dto/wallet-aggregate.dto';
import type { IdempotencyRecordDto } from '@modules/transactions/infrastructure/dto/idempotency-record.dto';
import type { TransactionDto } from '@modules/transactions/infrastructure/dto/transaction.dto';

/**
 * Consulta el estado persistido de una operación.
 */
export class HttpOperationStatusAdapter implements OperationStatusPort {
  /**
   * Repositorio del agregado financiero.
   *
   * @remarks
   * - Tipo: `HttpWalletAggregateRepository`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly repository: HttpWalletAggregateRepository;

  /**
   * Construye el adaptador de consulta.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param repository - Repositorio financiero.
   */
  public constructor(repository: HttpWalletAggregateRepository) {
    this.repository = repository;
  }

  /**
   * Recupera el estado de una operación.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param input - Información de la operación.
   * @returns Estado verificable.
   */
  public async find(input: GetOperationStatusInput): Promise<OperationStatus> {
    const wallet: WalletAggregateDto | null = await this.repository.findByUserId(input.userId);

    if (!wallet) {
      return { status: 'unknown' };
    }

    const record: IdempotencyRecordDto | undefined = wallet.idempotencyRecords.find(
      (item: IdempotencyRecordDto): boolean => item.key === input.idempotencyKey
    );

    if (!record) {
      return { status: 'unknown' };
    }

    const transaction: TransactionDto | undefined = wallet.transactions.find(
      (item: TransactionDto): boolean => item.id === record.transactionId
    );

    if (!transaction) {
      throw new ApplicationError('INVALID_RESPONSE', 'El registro de operación es inconsistente.');
    }

    return {
      status: 'confirmed',
      receipt: createTransactionReceipt(transaction),
    };
  }
}
