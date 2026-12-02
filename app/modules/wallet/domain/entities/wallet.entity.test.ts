import { describe, expect, it } from 'vitest';

import { Wallet } from './wallet.entity';
import { Money } from '@shared/domain/value-objects/money.vo';
import { unwrapResult } from '@tests/helpers/unwrap-result';
import type { Result } from '@shared/domain/result/result.type';
import type { DomainError } from '@shared/domain/errors/domain.error';

/**
 * Construye una cartera para las pruebas.
 *
 * @param cents - Saldo disponible en centavos.
 *
 * @returns Cartera financiera de tipo `Wallet`.
 */
function createWallet(cents: number): Wallet {
  return unwrapResult(
    Wallet.create({
      id: 'wallet-001',
      userId: 'user-001',
      balance: unwrapResult(Money.create(cents)),
    })
  );
}

describe('Entidad Wallet - RN-002', (): void => {
  it('debe crear una cartera con saldo disponible', (): void => {
    const wallet: Wallet = createWallet(500000);

    expect(wallet.balance.cents).toBe(500000);
    expect(wallet.userId).toBe('user-001');
  });

  it('debe rechazar una cartera sin propietario', (): void => {
    const result: Result<Wallet, DomainError> = Wallet.create({
      id: 'wallet-001',
      userId: '',
      balance: unwrapResult(Money.create(0)),
    });

    expect(result.ok).toBe(false);
  });

  it('debe permitir un cargo con saldo suficiente', (): void => {
    const wallet: Wallet = createWallet(500000);
    const amount: Money = unwrapResult(Money.create(125000));

    expect(wallet.canDebit(amount)).toBe(true);

    const updated: Wallet = unwrapResult(wallet.debit(amount));

    expect(updated.balance.cents).toBe(375000);
    expect(wallet.balance.cents).toBe(500000);
  });

  it('debe permitir utilizar todo el saldo', (): void => {
    const wallet: Wallet = createWallet(100);
    const amount: Money = unwrapResult(Money.create(100));

    expect(unwrapResult(wallet.debit(amount)).balance.cents).toBe(0);
  });

  it('debe rechazar un cargo superior al saldo', (): void => {
    const wallet: Wallet = createWallet(100);
    const amount: Money = unwrapResult(Money.create(101));

    expect(wallet.canDebit(amount)).toBe(false);

    const result: Result<Wallet, DomainError> = wallet.debit(amount);

    expect(result.ok).toBe(false);

    if (!result.ok) {
      expect(result.error.code).toBe('INSUFFICIENT_FUNDS');
    }
  });

  it('debe rechazar cargos de cero centavos', (): void => {
    const wallet: Wallet = createWallet(100);
    const amount: Money = unwrapResult(Money.create(0));

    expect(wallet.debit(amount).ok).toBe(false);
  });
});
