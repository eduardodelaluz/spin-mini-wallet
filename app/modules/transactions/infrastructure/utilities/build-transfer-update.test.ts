import { describe, expect, it } from 'vitest';

import { createWalletAggregateFixture } from '@tests/fixtures/wallet-aggregate.fixture';
import { unwrapResult } from '@tests/helpers/unwrap-result';
import { TransactionAmount } from '../../domain/value-objects/transaction-amount.vo';
import { buildTransferUpdate } from './build-transfer-update';

const wallet = createWalletAggregateFixture();
const input = {
  wallet,
  recipient: { id: 'contact-001', name: 'Contacto sintético' },
  amount: unwrapResult(TransactionAmount.create(1500)),
  transactionId: 'transfer-001',
  idempotencyKey: '550e8400-e29b-41d4-a716-446655440000',
  fingerprint: 'a'.repeat(64),
  timestamp: '2026-01-01T12:00:00.000Z',
};

describe('Construcción de la actualización financiera', () => {
  it.each([
    [{ balanceInCents: -1 }, 'INVALID_MONEY'],
    [{ id: '' }, 'INVALID_WALLET'],
    [{ balanceInCents: 1499 }, 'INSUFFICIENT_FUNDS'],
    [{ version: Number.MAX_SAFE_INTEGER }, 'INVALID_RESPONSE'],
  ] as const)('rechaza la actualización si el agregado no admite el débito', (override, code) => {
    const original = Object.freeze({ ...wallet, ...override });
    expect(() => buildTransferUpdate({ ...input, wallet: original })).toThrow(
      expect.objectContaining({ code })
    );
    expect(original.transactions).toEqual([]);
    expect(original.idempotencyRecords).toEqual([]);
  });

  it('rechaza la escritura de un comprobante con una fecha inválida', () => {
    expect(() => buildTransferUpdate({ ...input, timestamp: 'fecha-inválida' })).toThrow(
      expect.objectContaining({ code: 'INVALID_TRANSACTION' })
    );
  });
});
