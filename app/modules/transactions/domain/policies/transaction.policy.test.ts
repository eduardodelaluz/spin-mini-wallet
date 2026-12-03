import { describe, expect, it } from 'vitest';

import { TransactionPolicy } from './transaction.policy';
import { Money } from '@shared/domain/value-objects/money.vo';
import { unwrapResult } from '@tests/helpers/unwrap-result';
import type { Result } from '@shared/domain/result/result.type';
import type { TransactionAmount } from '@modules/transactions/domain/value-objects/transaction-amount.vo';
import type { DomainError } from '@shared/domain/errors/domain.error';

const policy = new TransactionPolicy();

describe('Política de transferencia', (): void => {
  it('RN-001: debe rechazar montos iguales a cero', (): void => {
    const result: Result<TransactionAmount, DomainError> = policy.validate({
      amountInCents: 0,
      balance: unwrapResult(Money.create(10000)),
      recipientId: 'contact-001',
    });

    expect(result.ok).toBe(false);

    if (!result.ok) {
      expect(result.error.code).toBe('INVALID_AMOUNT');
    }
  });

  it('RN-002: debe rechazar fondos insuficientes', (): void => {
    const policy = new TransactionPolicy();
    const result: Result<TransactionAmount, DomainError> = policy.validate({
      amountInCents: 10001,
      balance: unwrapResult(Money.create(10000)),
      recipientId: 'contact-001',
    });

    expect(result.ok).toBe(false);

    if (!result.ok) {
      expect(result.error.code).toBe('INSUFFICIENT_FUNDS');
    }
  });

  it.each([null, '', ' '])(
    'RN-003: debe rechazar un destinatario inválido',
    (recipientId: string | null): void => {
      const policy = new TransactionPolicy();
      const result: Result<TransactionAmount, DomainError> = policy.validate({
        amountInCents: 100,
        balance: unwrapResult(Money.create(10000)),
        recipientId,
      });

      expect(result.ok).toBe(false);

      if (!result.ok) {
        expect(result.error.code).toBe('RECIPIENT_REQUIRED');
      }
    }
  );

  it('debe aceptar una transferencia válida', (): void => {
    const policy = new TransactionPolicy();
    const result: Result<TransactionAmount, DomainError> = policy.validate({
      amountInCents: 100,
      balance: unwrapResult(Money.create(10000)),
      recipientId: 'contact-001',
    });

    expect(unwrapResult(result).cents).toBe(100);
  });

  it('debe aceptar una transferencia por el saldo exacto', (): void => {
    const policy = new TransactionPolicy();
    const result: Result<TransactionAmount, DomainError> = policy.validate({
      amountInCents: 10000,
      balance: unwrapResult(Money.create(10000)),
      recipientId: 'contact-001',
    });

    expect(result.ok).toBe(true);
  });
});

describe('Casos límite de TransactionPolicy', (): void => {
  const balance: Money = unwrapResult(Money.create(500000));

  it('debe permitir transferir exactamente el saldo disponible', (): void => {
    const result: Result<TransactionAmount, DomainError> = policy.validate({
      amountInCents: 500000,
      balance,
      recipientId: 'contact-001',
    });

    expect(result.ok).toBe(true);
  });

  it('debe rechazar un centavo por encima del saldo', (): void => {
    const result: Result<TransactionAmount, DomainError> = policy.validate({
      amountInCents: 500001,
      balance,
      recipientId: 'contact-001',
    });

    expect(result).toMatchObject({
      ok: false,
      error: {
        code: 'INSUFFICIENT_FUNDS',
      },
    });
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
    'debe rechazar el importe inválido %s',
    (amount: number): void => {
      const result: Result<TransactionAmount, DomainError> = policy.validate({
        amountInCents: amount,
        balance,
        recipientId: 'contact-001',
      });

      expect(result).toMatchObject({
        ok: false,
        error: {
          code: 'INVALID_AMOUNT',
        },
      });
    }
  );

  it.each([null, '', '   '])(
    'debe rechazar un destinatario inválido',
    (recipientId: string | null): void => {
      const result: Result<TransactionAmount, DomainError> = policy.validate({
        amountInCents: 10000,
        balance,
        recipientId,
      });

      expect(result).toMatchObject({
        ok: false,
        error: {
          code: 'RECIPIENT_REQUIRED',
        },
      });
    }
  );
});
