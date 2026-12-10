import { describe, expect, it } from 'vitest';

import type { Currency } from '../types/currency.type';
import { Money } from './money.vo';
import { unwrapResult } from '@tests/helpers/unwrap-result';
import type { Result } from '@shared/domain/result/result.type';
import type { DomainError } from '@shared/domain/errors/domain.error';

describe('Money', (): void => {
  it.each([0, 1, 100, 15025])(
    'debe aceptar una cantidad válida de %s centavos',
    (cents: number): void => {
      const money: Money = unwrapResult(Money.create(cents));

      expect(money.cents).toBe(cents);
      expect(money.currency).toBe('MXN');
    }
  );

  it.each([
    -1,
    -100,
    0.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
  ])('debe rechazar una cantidad inválida: %s', (cents: number): void => {
    const result: Result<Money, DomainError> = Money.create(cents);

    expect(result.ok).toBe(false);

    if (!result.ok) {
      expect(result.error.code).toBe('INVALID_MONEY');
    }
  });

  it('rechaza monedas no admitidas que llegan desde un límite externo', (): void => {
    expect(Money.create(100, 'USD' as Currency)).toMatchObject({
      ok: false,
      error: { code: 'CURRENCY_MISMATCH' },
    });
  });

  it('debe sumar cantidades sin perder precisión', (): void => {
    const first: Money = unwrapResult(Money.create(10));
    const second: Money = unwrapResult(Money.create(20));
    const result: Money = unwrapResult(first.add(second));

    expect(result.cents).toBe(30);
    expect(first.cents).toBe(10);
  });

  it('debe rechazar una suma fuera del rango seguro', (): void => {
    const first: Money = unwrapResult(Money.create(Number.MAX_SAFE_INTEGER));
    const second: Money = unwrapResult(Money.create(1));

    expect(first.add(second).ok).toBe(false);
  });

  it('debe restar cantidades correctamente', (): void => {
    const balance: Money = unwrapResult(Money.create(1000));
    const amount: Money = unwrapResult(Money.create(300));
    const result: Money = unwrapResult(balance.subtract(amount));

    expect(result.cents).toBe(700);
    expect(balance.cents).toBe(1000);
  });

  it('debe permitir que el saldo quede en cero', (): void => {
    const money: Money = unwrapResult(Money.create(100));

    expect(unwrapResult(money.subtract(money)).cents).toBe(0);
  });

  it('debe rechazar una resta superior al saldo', (): void => {
    const balance: Money = unwrapResult(Money.create(100));
    const amount: Money = unwrapResult(Money.create(101));
    const result: Result<Money, DomainError> = balance.subtract(amount);

    expect(result.ok).toBe(false);

    if (!result.ok) {
      expect(result.error.code).toBe('INSUFFICIENT_FUNDS');
    }
  });

  it('debe comparar cantidades equivalentes', (): void => {
    const first: Money = unwrapResult(Money.create(100));
    const second: Money = unwrapResult(Money.create(100));
    const third: Money = unwrapResult(Money.create(200));

    expect(first.equals(second)).toBe(true);
    expect(first.equals(third)).toBe(false);
  });

  it('debe construir objetos inmutables', (): void => {
    const money: Money = unwrapResult(Money.create(100));

    expect(Object.isFrozen(money)).toBe(true);
  });
});
