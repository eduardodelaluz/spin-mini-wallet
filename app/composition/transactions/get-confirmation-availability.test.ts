import { describe, expect, it, vi } from 'vitest';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import { createWalletAggregateFixture } from '@tests/fixtures/wallet-aggregate.fixture';
import { createHttpReadFixture } from '@tests/helpers/create-http-read-fixture';
import { getConfirmationAvailability } from './get-confirmation-availability';

vi.mock('server-only', () => ({}));
vi.mock('@composition/http/get-server-http-client', () => ({ getServerHttpClient: vi.fn() }));

const wallet = createWalletAggregateFixture();
const reservation = {
  key: '550e8400-e29b-41d4-a716-446655440000',
  fingerprint: 'a'.repeat(64),
  phase: 'executing',
};
const confirmedAt = '2026-01-01T12:00:00.000Z';

describe('getConfirmationAvailability', () => {
  it('permite confirmar cuando la cartera del titular carece de reserva', async () => {
    const { client, get } = createHttpReadFixture([wallet]);
    vi.mocked(getServerHttpClient).mockReturnValue(client);
    await expect(getConfirmationAvailability(wallet.userId)).resolves.toEqual({
      status: 'available',
    });
    expect(get).toHaveBeenCalledExactlyOnceWith('/wallets', { params: { userId: wallet.userId } });
    expect(client.patch).not.toHaveBeenCalled();
  });

  it('mantiene pendiente una reserva sin recibo registrado', async () => {
    const { client } = createHttpReadFixture([{ ...wallet, confirmationReservation: reservation }]);
    vi.mocked(getServerHttpClient).mockReturnValue(client);
    await expect(getConfirmationAvailability(wallet.userId)).resolves.toEqual({
      status: 'pending',
    });
  });

  it('recupera solo el recibo asociado a la clave reservada', async () => {
    const transaction = {
      id: 'transfer-001',
      walletId: wallet.id,
      recipientId: 'contact-001',
      recipientName: 'Contacto de prueba',
      amountInCents: 1500,
      currency: 'MXN',
      status: 'confirmed',
      createdAt: confirmedAt,
      confirmedAt,
    };
    const otherTransaction = { ...transaction, id: 'transfer-other' };
    const record = {
      key: reservation.key,
      fingerprint: reservation.fingerprint,
      transactionId: transaction.id,
      createdAt: confirmedAt,
    };
    const { client } = createHttpReadFixture([
      {
        ...wallet,
        confirmationReservation: reservation,
        transactions: [otherTransaction, transaction],
        idempotencyRecords: [
          {
            ...record,
            key: '550e8400-e29b-41d4-a716-446655440001',
            transactionId: otherTransaction.id,
          },
          record,
        ],
      },
    ]);
    vi.mocked(getServerHttpClient).mockReturnValue(client);
    await expect(getConfirmationAvailability(wallet.userId)).resolves.toEqual({
      status: 'confirmed',
      transactionId: transaction.id,
    });
  });

  it.each([
    ['ausente', []],
    ['ajena', [{ ...wallet, userId: 'user-other' }]],
    ['malformada', [{ ...wallet, confirmationReservation: { ...reservation, key: 'invalid' } }]],
  ])('bloquea el flujo cuando la cartera está %s', async (_, data) => {
    const { client } = createHttpReadFixture(data);
    vi.mocked(getServerHttpClient).mockReturnValue(client);
    await expect(getConfirmationAvailability(wallet.userId)).resolves.toEqual({
      status: 'unavailable',
    });
  });

  it('bloquea el flujo cuando falla el transporte', async () => {
    const { client, get } = createHttpReadFixture([]);
    get.mockRejectedValueOnce(new Error('Fallo de lectura sintético'));
    vi.mocked(getServerHttpClient).mockReturnValue(client);
    await expect(getConfirmationAvailability(wallet.userId)).resolves.toEqual({
      status: 'unavailable',
    });
  });
});
