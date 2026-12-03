import { ApplicationError } from '@shared/application/errors/application.error';
import type { TransactionReceipt } from '../../application/confirm-transaction/contracts/transaction-receipt.interface';
import type { TransactionDto } from '../dto/transaction.dto';

/**
 * Construye un comprobante desde una
 * transacción previamente confirmada.
 *
 * @param transaction - Movimiento persistido.
 * @returns Comprobante de transferencia.
 * @throws ApplicationError cuando el movimiento
 * no se encuentra confirmado.
 */
export function createTransactionReceipt(transaction: TransactionDto): TransactionReceipt {
  if (transaction.status !== 'confirmed' || transaction.confirmedAt === null) {
    throw new ApplicationError(
      'INVALID_RESPONSE',
      'La transacción no cuenta con un comprobante válido.'
    );
  }

  return Object.freeze({
    transactionId: transaction.id,
    recipientName: transaction.recipientName,
    amountInCents: transaction.amountInCents,
    currency: transaction.currency,
    confirmedAt: transaction.confirmedAt,
    status: 'confirmed',
  });
}
