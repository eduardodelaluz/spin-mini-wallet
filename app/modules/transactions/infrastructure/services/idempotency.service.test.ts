import { describe, expect, it } from 'vitest';

import { createWalletAggregateFixture } from '@tests/fixtures/wallet-aggregate.fixture';
import type { WalletAggregateDto } from '../dto/wallet-aggregate.dto';
import { IdempotencyService } from './idempotency.service';
import type { TransactionReceipt } from '@modules/transactions/application/confirm-transaction/contracts/transaction-receipt.interface';

describe('Recuperación idempotente', (): void => {
  const service = new IdempotencyService();
  const key = '550e8400-e29b-41d4-a716-446655440000';
  const fingerprint = 'a'.repeat(64);
  const wallet: WalletAggregateDto = {
    ...createWalletAggregateFixture(),
    transactions: [
      {
        id: 'transaction-001',
        walletId: 'wallet-001',
        recipientId: 'contact-001',
        recipientName: 'Ana Martínez',
        amountInCents: 75000,
        currency: 'MXN',
        status: 'confirmed',
        createdAt: '2026-01-15T12:00:00.000Z',
        confirmedAt: '2026-01-15T12:00:00.000Z',
      },
    ],
    idempotencyRecords: [
      {
        key,
        fingerprint,
        transactionId: 'transaction-001',
        createdAt: '2026-01-15T12:00:00.000Z',
      },
    ],
  };

  it('debe recuperar el comprobante original', (): void => {
    expect(service.resolve(wallet, key, fingerprint)).toMatchObject({
      transactionId: 'transaction-001',
      amountInCents: 75000,
      status: 'confirmed',
    });
  });

  it('debe devolver null para operaciones nuevas', (): void => {
    expect(service.resolve(createWalletAggregateFixture(), key, fingerprint)).toBeNull();
  });

  it('debe rechazar la reutilización con otro contenido', (): void => {
    expect((): TransactionReceipt | null => service.resolve(wallet, key, 'b'.repeat(64))).toThrow(
      expect.objectContaining({
        code: 'IDEMPOTENCY_CONFLICT',
      })
    );
  });

  it('debe rechazar referencias inconsistentes', (): void => {
    expect((): TransactionReceipt | null =>
      service.resolve(
        {
          ...wallet,
          transactions: [],
        },
        key,
        fingerprint
      )
    ).toThrow(
      expect.objectContaining({
        code: 'INVALID_RESPONSE',
      })
    );
  });
});
