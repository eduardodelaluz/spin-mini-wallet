import { describe, expect, it, vi } from 'vitest';

import { createWalletAggregateFixture } from '@tests/fixtures/wallet-aggregate.fixture';
import { createHttpReadFixture } from '@tests/helpers/create-http-read-fixture';
import { GetOperationStatusUseCase } from '../../application/get-operation-status/get-operation-status.use-case';
import { HttpWalletAggregateRepository } from '../repositories/http-wallet-aggregate.repository';
import { HttpOperationStatusAdapter } from './http-operation-status.adapter';

vi.mock('server-only', () => ({}));

const input = {
  userId: 'user-001',
  idempotencyKey: '550e8400-e29b-41d4-a716-446655440000',
};
const confirmedAt = '2026-01-01T12:00:00.000Z';

describe('Consulta de operación persistida', () => {
  it.each([[], [createWalletAggregateFixture()]])(
    'conserva la incertidumbre si no hay registro',
    async (...wallets) => {
      const { client, get } = createHttpReadFixture(wallets);
      const useCase = new GetOperationStatusUseCase(
        new HttpOperationStatusAdapter(new HttpWalletAggregateRepository(client))
      );

      await expect(useCase.execute(input)).resolves.toEqual({
        ok: true,
        value: { status: 'unknown' },
      });
      expect(get).toHaveBeenCalledWith('/wallets', { params: { userId: input.userId } });
      expect(client.patch).not.toHaveBeenCalled();
    }
  );

  it('recupera el recibo registrado por el titular', async () => {
    const transaction = {
      id: 'transfer-a',
      walletId: 'wallet-001',
      recipientId: 'contact-001',
      recipientName: 'Contacto de prueba',
      amountInCents: 1500,
      currency: 'MXN',
      status: 'confirmed',
      createdAt: confirmedAt,
      confirmedAt,
    };
    const { client } = createHttpReadFixture([
      {
        ...createWalletAggregateFixture(),
        transactions: [transaction],
        idempotencyRecords: [
          {
            key: input.idempotencyKey,
            fingerprint: 'a'.repeat(64),
            transactionId: transaction.id,
            createdAt: confirmedAt,
          },
        ],
      },
    ]);
    const useCase = new GetOperationStatusUseCase(
      new HttpOperationStatusAdapter(new HttpWalletAggregateRepository(client))
    );

    await expect(useCase.execute(input)).resolves.toEqual({
      ok: true,
      value: {
        status: 'confirmed',
        receipt: {
          transactionId: transaction.id,
          recipientName: transaction.recipientName,
          amountInCents: transaction.amountInCents,
          currency: 'MXN',
          confirmedAt,
          status: 'confirmed',
        },
      },
    });
  });

  it('rechaza claves inválidas sin consultar y evita exponer carteras ajenas', async () => {
    const { client, get } = createHttpReadFixture([createWalletAggregateFixture()]);
    const useCase = new GetOperationStatusUseCase(
      new HttpOperationStatusAdapter(new HttpWalletAggregateRepository(client))
    );

    await expect(useCase.execute({ ...input, idempotencyKey: 'invalid' })).resolves.toMatchObject({
      ok: false,
      error: { code: 'INVALID_INPUT' },
    });
    expect(get).not.toHaveBeenCalled();
    await expect(useCase.execute({ ...input, userId: 'user-other' })).resolves.toMatchObject({
      ok: false,
      error: { code: 'INVALID_RESPONSE' },
    });
  });
});
