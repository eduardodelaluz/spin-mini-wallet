import { describe, expect, it } from 'vitest';

import { createHttpReadFixture } from '@tests/helpers/create-http-read-fixture';
import { HttpError } from '@shared/infrastructure/http/errors/http-error';
import { TransactionMapper } from '../mappers/transaction.mapper';
import { HttpTransactionRepository } from './http-transaction.repository';

const movement = {
  id: 'transfer-a',
  walletId: 'wallet-001',
  recipientId: 'contact-001',
  recipientName: 'Contacto de prueba',
  amountInCents: 1500,
  currency: 'MXN',
  status: 'confirmed',
  createdAt: '2026-01-01T12:00:00.000Z',
  confirmedAt: '2026-01-01T12:00:00.000Z',
};

describe('HttpTransactionRepository', () => {
  it('ordena por fecha y por identificador y respeta el límite', async () => {
    const { client, get } = createHttpReadFixture({
      id: movement.walletId,
      transactions: [
        movement,
        { ...movement, id: 'transfer-b' },
        { ...movement, id: 'transfer-c', createdAt: '2026-01-01T11:00:00.000Z' },
      ],
    });
    const repository = new HttpTransactionRepository(client, new TransactionMapper());

    const recent = await repository.findRecent(movement.walletId, 2);

    expect(recent.map(({ id }) => id)).toEqual(['transfer-b', 'transfer-a']);
    expect(get).toHaveBeenCalledWith('/wallets/wallet-001');
  });

  it.each([0, 101, 1.5])('rechaza el límite %s sin consultar la cartera', async (limit) => {
    const { client, get } = createHttpReadFixture(null);
    const repository = new HttpTransactionRepository(client, new TransactionMapper());

    await expect(repository.findRecent(movement.walletId, limit)).rejects.toMatchObject({
      code: 'INVALID_INPUT',
    });
    expect(get).not.toHaveBeenCalled();
  });

  it('recupera un comprobante confirmado y excluye movimientos pendientes o ausentes', async () => {
    const { client } = createHttpReadFixture({
      id: movement.walletId,
      transactions: [
        movement,
        { ...movement, id: 'transfer-b', status: 'pending', confirmedAt: null },
      ],
    });
    const repository = new HttpTransactionRepository(client, new TransactionMapper());

    await expect(
      repository.findByIdAndWalletId(movement.id, movement.walletId)
    ).resolves.toMatchObject({
      id: movement.id,
      status: 'confirmed',
    });
    await expect(repository.findByIdAndWalletId('missing', movement.walletId)).resolves.toBeNull();
    await expect(
      repository.findReceiptByIdAndWalletId(movement.id, movement.walletId)
    ).resolves.toEqual({
      transactionId: movement.id,
      recipientName: movement.recipientName,
      amountInCents: movement.amountInCents,
      currency: movement.currency,
      confirmedAt: movement.confirmedAt,
      status: 'confirmed',
    });
    await expect(
      repository.findReceiptByIdAndWalletId('transfer-b', movement.walletId)
    ).resolves.toBeNull();
    await expect(
      repository.findReceiptByIdAndWalletId('missing', movement.walletId)
    ).resolves.toBeNull();
  });

  it.each([
    { id: 'wallet-other', transactions: [movement] },
    { id: movement.walletId, transactions: [movement, movement] },
    { id: movement.walletId, transactions: [{ ...movement, walletId: 'wallet-other' }] },
    {
      id: movement.walletId,
      transactions: [{ ...movement, confirmedAt: '2025-12-31T12:00:00.000Z' }],
    },
  ])('rechaza un agregado inconsistente', async (data) => {
    const { client } = createHttpReadFixture(data);
    const repository = new HttpTransactionRepository(client, new TransactionMapper());

    await expect(repository.findRecent(movement.walletId, 1)).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
  });

  it.each([
    ['HTTP_NOT_FOUND', 404, 'NOT_FOUND'],
    ['HTTP_SERVER_ERROR', 500, 'SERVICE_UNAVAILABLE'],
  ] as const)('normaliza %s al recuperar movimientos', async (code, status, expected) => {
    const { client, get } = createHttpReadFixture(null);
    get.mockRejectedValue(new HttpError(code, 'Error de prueba', 'cert-078', status));
    const repository = new HttpTransactionRepository(client, new TransactionMapper());

    await expect(repository.findRecent(movement.walletId, 1)).rejects.toMatchObject({
      code: expected,
    });
  });
});
