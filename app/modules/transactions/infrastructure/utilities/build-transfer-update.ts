import { ApplicationError } from '@shared/application/errors/application.error';
import { Money } from '@shared/domain/value-objects/money.vo';
import { Wallet } from '@modules/wallet/domain/entities/wallet.entity';
import { Transaction } from '../../domain/entities/transaction.entity';
import type { BuildTransferInput } from '../contracts/build-transfer-input.interface';
import type { TransactionDto } from '../dto/transaction.dto';
import type { WalletUpdateDto } from '../dto/wallet-update.dto';
import type { Result } from '@shared/domain/result/result.type';
import type { DomainError } from '@shared/domain/errors/domain.error';

/**
 * Construye una actualización financiera
 * sin modificar el agregado original.
 *
 * @remarks
 * Reutiliza las entidades y Value Objects
 * para proteger las invariantes del dominio.
 *
 * @param input - Información de la transferencia.
 * @returns Actualización del agregado financiero.
 */
export function buildTransferUpdate(input: BuildTransferInput): WalletUpdateDto {
  const balance: Result<Money, DomainError> = Money.create(
    input.wallet.balanceInCents,
    input.wallet.currency
  );

  if (!balance.ok) {
    throw balance.error;
  }

  const wallet: Result<Wallet, DomainError> = Wallet.create({
    id: input.wallet.id,
    userId: input.wallet.userId,
    balance: balance.value,
  });

  if (!wallet.ok) {
    throw wallet.error;
  }

  const updatedWallet: Result<Wallet, DomainError> = wallet.value.debit(input.amount.toMoney());

  if (!updatedWallet.ok) {
    throw updatedWallet.error;
  }

  const transaction: Result<Transaction, DomainError> = Transaction.create({
    id: input.transactionId,
    walletId: input.wallet.id,
    recipientId: input.recipient.id,
    amount: input.amount,
    createdAt: input.timestamp,
  });

  if (!transaction.ok) {
    throw transaction.error;
  }

  const confirmed: Result<Transaction, DomainError> = transaction.value.confirm();

  if (!confirmed.ok) {
    throw confirmed.error;
  }

  const version = input.wallet.version + 1;

  if (!Number.isSafeInteger(version)) {
    throw new ApplicationError('INVALID_RESPONSE', 'La revisión de la cartera no es válida.');
  }

  const movement: TransactionDto = {
    id: confirmed.value.id,
    walletId: confirmed.value.walletId,
    recipientId: confirmed.value.recipientId,
    recipientName: input.recipient.name,
    amountInCents: confirmed.value.amount.cents,
    currency: input.wallet.currency,
    status: confirmed.value.status,
    createdAt: confirmed.value.createdAt,
    confirmedAt: input.timestamp,
  };

  return {
    balanceInCents: updatedWallet.value.balance.cents,
    ...(input.wallet.confirmationReservation
      ? { confirmationReservation: input.wallet.confirmationReservation }
      : {}),
    version,
    transactions: [...input.wallet.transactions, movement],
    idempotencyRecords: [
      ...input.wallet.idempotencyRecords,
      {
        key: input.idempotencyKey,
        fingerprint: input.fingerprint,
        transactionId: movement.id,
        createdAt: input.timestamp,
      },
    ],
  };
}
