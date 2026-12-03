import { ApplicationError } from '@shared/application/errors/application.error';
import type { WalletAggregateDto } from '../dto/wallet-aggregate.dto';
import type { TransactionDto } from '@modules/transactions/infrastructure/dto/transaction.dto';
import type { IdempotencyRecordDto } from '@modules/transactions/infrastructure/dto/idempotency-record.dto';

/**
 * Comprueba la consistencia interna
 * del agregado financiero.
 *
 * @param wallet - Agregado previamente validado.
 * @returns No devuelve contenido.
 * @throws ApplicationError cuando existen
 * referencias inconsistentes.
 */
export function validateWalletAggregate(wallet: WalletAggregateDto): void {
  const transactions = new Map(
    wallet.transactions.map((transaction: TransactionDto): [string, TransactionDto] => [
      transaction.id,
      transaction,
    ])
  );

  const invalidOwnership = wallet.transactions.some(
    (transaction: TransactionDto): boolean => transaction.walletId !== wallet.id
  );

  const invalidReferences = wallet.idempotencyRecords.some(
    (record: IdempotencyRecordDto): boolean =>
      transactions.get(record.transactionId)?.status !== 'confirmed'
  );

  if (invalidOwnership || invalidReferences) {
    throw new ApplicationError(
      'INVALID_RESPONSE',
      'El agregado financiero contiene inconsistencias.'
    );
  }
}
