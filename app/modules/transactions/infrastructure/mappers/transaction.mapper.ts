import type { Mapper } from '@shared/application/contracts/mapper.interface';
import { resolveDomainResult } from '@shared/infrastructure/mappers/resolve-domain-result';
import { Transaction } from '@modules/transactions/domain/entities/transaction.entity';
import { TransactionAmount } from '@modules/transactions/domain/value-objects/transaction-amount.vo';
import type { TransactionDto } from '../dto/transaction.dto';

/**
 * Reconstruye movimientos financieros
 * a partir de información persistida.
 */
export class TransactionMapper implements Mapper<TransactionDto, Transaction> {
  /**
   * Transforma un DTO en una entidad.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param source - Movimiento validado.
   * @returns Transacción reconstruida.
   */
  public map(source: TransactionDto): Transaction {
    const amount: TransactionAmount = resolveDomainResult(
      TransactionAmount.create(source.amountInCents)
    );

    return resolveDomainResult(
      Transaction.rehydrate({
        id: source.id,
        walletId: source.walletId,
        recipientId: source.recipientId,
        amount,
        status: source.status,
        createdAt: source.createdAt,
      })
    );
  }
}
