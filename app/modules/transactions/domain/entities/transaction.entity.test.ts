import { describe, expect, it } from 'vitest';

import type { TransactionProps } from '../contracts/transaction-props.interface';
import { Transaction } from './transaction.entity';
import { TransactionAmount } from '../value-objects/transaction-amount.vo';
import { unwrapResult } from '@tests/helpers/unwrap-result';
import type { Result } from '@shared/domain/result/result.type';
import type { DomainError } from '@shared/domain/errors/domain.error';

/**
 * Genera los datos válidos de una transferencia.
 *
 * @returns Propiedades de una transacción pendiente.
 */
function createProps(): Omit<TransactionProps, 'status'> {
  return {
    id: 'transaction-001',
    walletId: 'wallet-001',
    recipientId: 'contact-001',
    amount: unwrapResult(TransactionAmount.create(15000)),
    createdAt: '2026-01-01T12:00:00.000Z',
  };
}

describe('Entidad Transaction', (): void => {
  it('debe crear una transacción pendiente', (): void => {
    const transaction: Transaction = unwrapResult(Transaction.create(createProps()));

    expect(transaction.status).toBe('pending');
    expect(transaction.amount.cents).toBe(15000);
  });

  it('debe rechazar una transacción sin destinatario', (): void => {
    const result: Result<Transaction, DomainError> = Transaction.create({
      ...createProps(),
      recipientId: '',
    });

    expect(result.ok).toBe(false);

    if (!result.ok) {
      expect(result.error.code).toBe('RECIPIENT_REQUIRED');
    }
  });

  it('debe rechazar una transacción sin identificador', (): void => {
    const result: Result<Transaction, DomainError> = Transaction.create({
      ...createProps(),
      id: '',
    });

    expect(result.ok).toBe(false);
  });

  it('debe rechazar fechas inválidas', (): void => {
    const result: Result<Transaction, DomainError> = Transaction.create({
      ...createProps(),
      createdAt: 'fecha-invalida',
    });

    expect(result.ok).toBe(false);
  });

  it.each(['pending', 'confirmed', 'rejected'] as const)(
    'debe reconstruir el estado persistido %s y normalizar los identificadores',
    (status): void => {
      const transaction = unwrapResult(
        Transaction.rehydrate({
          ...createProps(),
          id: ' transaction-001 ',
          walletId: ' wallet-001 ',
          recipientId: ' contact-001 ',
          status,
        })
      );

      expect(transaction).toMatchObject({
        ...createProps(),
        status,
      });
      expect(Object.isFrozen(transaction)).toBe(true);
    }
  );

  it('debe rechazar un estado persistido fuera del contrato', (): void => {
    expect(
      Transaction.rehydrate({
        ...createProps(),
        status: 'unknown' as TransactionProps['status'],
      })
    ).toMatchObject({ ok: false, error: { code: 'INVALID_TRANSACTION_STATE' } });
  });

  it('debe rechazar la reconstrucción de una transacción sin cartera', (): void => {
    expect(
      Transaction.rehydrate({ ...createProps(), walletId: ' ', status: 'confirmed' })
    ).toMatchObject({ ok: false, error: { code: 'INVALID_TRANSACTION' } });
  });

  it('debe rechazar fechas que no usan el formato canónico UTC', (): void => {
    expect(
      Transaction.create({ ...createProps(), createdAt: '2026-01-01T12:00:00Z' })
    ).toMatchObject({
      ok: false,
      error: { code: 'INVALID_TRANSACTION' },
    });
  });

  it('debe confirmar una transacción pendiente', (): void => {
    const pending: Transaction = unwrapResult(Transaction.create(createProps()));
    const confirmed: Transaction = unwrapResult(pending.confirm());

    expect(confirmed.status).toBe('confirmed');
    expect(pending.status).toBe('pending');
  });

  it('debe rechazar una transacción pendiente', (): void => {
    const pending: Transaction = unwrapResult(Transaction.create(createProps()));
    const rejected: Transaction = unwrapResult(pending.reject());

    expect(rejected.status).toBe('rejected');
  });

  it('debe impedir confirmar una transacción confirmada', (): void => {
    const pending: Transaction = unwrapResult(Transaction.create(createProps()));
    const confirmed: Transaction = unwrapResult(pending.confirm());

    expect(confirmed.confirm().ok).toBe(false);
    expect(confirmed.reject().ok).toBe(false);
  });

  it('debe impedir confirmar una transacción rechazada', (): void => {
    const pending: Transaction = unwrapResult(Transaction.create(createProps()));
    const rejected: Transaction = unwrapResult(pending.reject());

    expect(rejected.confirm().ok).toBe(false);
  });
});
