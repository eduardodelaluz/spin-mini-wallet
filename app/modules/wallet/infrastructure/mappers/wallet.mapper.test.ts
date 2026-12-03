import { describe, expect, it } from 'vitest';

import { WalletMapper } from './wallet.mapper';
import type { Wallet } from '@modules/wallet/domain/entities/wallet.entity';

describe('Transformación de carteras', (): void => {
  const mapper = new WalletMapper();

  it('debe construir una cartera válida', (): void => {
    const wallet: Wallet = mapper.map({
      id: 'wallet-001',
      userId: 'user-001',
      balanceInCents: 500000,
      currency: 'MXN',
    });

    expect(wallet.id).toBe('wallet-001');
    expect(wallet.userId).toBe('user-001');
    expect(wallet.balance.cents).toBe(500000);
    expect(wallet.balance.currency).toBe('MXN');
  });

  it('debe rechazar un saldo negativo', (): void => {
    expect((): Wallet =>
      mapper.map({
        id: 'wallet-001',
        userId: 'user-001',
        balanceInCents: -100,
        currency: 'MXN',
      })
    ).toThrow();
  });

  it('debe aceptar una cartera sin saldo', (): void => {
    const wallet: Wallet = mapper.map({
      id: 'wallet-001',
      userId: 'user-001',
      balanceInCents: 0,
      currency: 'MXN',
    });

    expect(wallet.balance.cents).toBe(0);
  });
});
