import { describe, expect, it } from 'vitest';

import { TransactionAmount } from './transaction-amount.vo';
import { unwrapResult } from '@tests/helpers/unwrap-result';
import type { Result } from '@shared/domain/result/result.type';
import type { DomainError } from '@shared/domain/errors/domain.error';

describe('TransactionAmount - RN-001', (): void => {
  it.each([1, 100, 15025])('debe aceptar un monto válido de %s centavos', (cents: number): void => {
    const amount: TransactionAmount = unwrapResult(TransactionAmount.create(cents));

    expect(amount.cents).toBe(cents);
    expect(amount.toMoney().cents).toBe(cents);
  });

  it.each([0, -1, -100, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
    'debe rechazar el monto inválido %s',
    (cents: number): void => {
      const result: Result<TransactionAmount, DomainError> = TransactionAmount.create(cents);

      expect(result.ok).toBe(false);

      if (!result.ok) {
        expect(result.error.code).toBe('INVALID_AMOUNT');
      }
    }
  );
});
