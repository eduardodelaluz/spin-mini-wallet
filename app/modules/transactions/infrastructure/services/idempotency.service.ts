import { ApplicationError } from '@shared/application/errors/application.error';
import type { TransactionReceipt } from '../../application/confirm-transaction/contracts/transaction-receipt.interface';
import type { WalletAggregateDto } from '../dto/wallet-aggregate.dto';
import { createTransactionReceipt } from '../utilities/create-transaction-receipt';
import type { IdempotencyRecordDto } from '@modules/transactions/infrastructure/dto/idempotency-record.dto';
import type { TransactionDto } from '@modules/transactions/infrastructure/dto/transaction.dto';

/**
 * Administra la recuperación de operaciones
 * previamente confirmadas.
 */
export class IdempotencyService {
  /**
   * Recupera el comprobante asociado con
   * una clave de idempotencia.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param wallet - Agregado financiero.
   * @param key - Clave de idempotencia.
   * @param fingerprint - Huella de la solicitud.
   * @returns Comprobante existente o null.
   * @throws ApplicationError cuando la clave
   * corresponde a una solicitud diferente.
   */
  public resolve(
    wallet: WalletAggregateDto,
    key: string,
    fingerprint: string
  ): TransactionReceipt | null {
    const record: IdempotencyRecordDto | undefined = wallet.idempotencyRecords.find(
      (item: IdempotencyRecordDto): boolean => item.key === key
    );

    if (!record) {
      return null;
    }

    if (record.fingerprint !== fingerprint) {
      throw new ApplicationError(
        'IDEMPOTENCY_CONFLICT',
        'La clave pertenece a una operación diferente.'
      );
    }

    const transaction: TransactionDto | undefined = wallet.transactions.find(
      (item: TransactionDto): boolean => item.id === record.transactionId
    );

    if (!transaction) {
      throw new ApplicationError(
        'INVALID_RESPONSE',
        'No fue posible recuperar la operación registrada.'
      );
    }

    return createTransactionReceipt(transaction);
  }
}
