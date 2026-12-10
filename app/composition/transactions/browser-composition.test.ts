import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getBrowserHttpClient } from '@composition/http/get-browser-http-client';
import { login } from '@composition/authentication/login';
import { logout } from '@composition/authentication/logout';
import { createHttpReadFixture } from '@tests/helpers/create-http-read-fixture';
import { CONTACTS_GATEWAY } from './contacts-gateway.constant';
import { CONFIRMATION_GATEWAY } from './confirmation-gateway.constant';

vi.mock('@composition/http/get-browser-http-client', () => ({ getBrowserHttpClient: vi.fn() }));

const key = '550e8400-e29b-41d4-a716-446655440000';
const contact = {
  id: 'contact-001',
  name: 'Contacto sintético',
  reference: 'demo-001',
  favorite: true,
};
const meta = { requestId: key };

describe('Puertos conectados al BFF del navegador', () => {
  const { client, get } = createHttpReadFixture([]);

  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getBrowserHttpClient).mockReturnValue(client);
  });

  it('abre y cierra sesión sin reintentar escrituras', async () => {
    const input = { identifier: 'user@example.test' };
    await login(input);
    await logout();
    expect(client.post).toHaveBeenNthCalledWith(1, '/auth/login', input, { skipRetry: true });
    expect(client.post).toHaveBeenNthCalledWith(2, '/auth/logout', {}, { skipRetry: true });
  });

  it('consulta favoritos con cancelación y registra mediante los adaptadores existentes', async () => {
    const { name, reference, favorite } = contact;
    const signal = new AbortController().signal;
    get.mockResolvedValueOnce({ data: { data: [{ ...contact, userId: 'user-001' }], meta } });
    vi.mocked(client.post).mockResolvedValueOnce({
      data: { data: { ...contact, userId: 'user-001' }, meta },
      status: 201,
      correlationId: key,
      attempts: 1,
      durationMs: 1,
    });
    await expect(CONTACTS_GATEWAY.findFavorites(signal)).resolves.toEqual([contact]);
    await expect(CONTACTS_GATEWAY.create({ name, reference, favorite })).resolves.toEqual(contact);
    expect(get).toHaveBeenCalledExactlyOnceWith('/contacts', { signal });
    expect(client.post).toHaveBeenCalledExactlyOnceWith(
      '/contacts',
      { name, reference, favorite },
      { skipRetry: true }
    );
  });

  it('comprueba el contexto de sesión y conserva la clave desde la reserva hasta el débito', async () => {
    const sessionId = 'session-001';
    const options = { sessionContext: sessionId, idempotencyKey: key, skipRetry: true };
    const payload = { amountInCents: 1500, recipientId: 'contact-001' };
    const receipt = {
      transactionId: 'transfer-001',
      recipientName: contact.name,
      amountInCents: 1500,
      currency: 'MXN',
      confirmedAt: '2026-01-01T12:00:00.000Z',
      status: 'confirmed',
    };
    const response = {
      status: 204,
      data: undefined,
      correlationId: key,
      attempts: 1,
      durationMs: 1,
    };
    get.mockResolvedValueOnce({
      ...response,
      status: 200,
      data: {
        data: { user: { id: 'user-001', name: 'Usuario sintético' }, expiresAt: 4070952000 },
        meta,
      },
    });
    vi.mocked(client.put).mockResolvedValueOnce(response);
    vi.mocked(client.post).mockResolvedValueOnce({
      ...response,
      status: 200,
      data: { data: receipt, meta },
    });
    vi.mocked(client.patch).mockResolvedValueOnce(response);

    await expect(CONFIRMATION_GATEWAY.isCurrentSession(sessionId)).resolves.toBe(true);
    await expect(
      CONFIRMATION_GATEWAY.confirm({ ...payload, sessionId, idempotencyKey: key })
    ).resolves.toEqual({ status: 'confirmed', receipt });
    await expect(
      CONFIRMATION_GATEWAY.acknowledge(receipt.transactionId, sessionId)
    ).resolves.toBeUndefined();
    expect(client.put).toHaveBeenCalledExactlyOnceWith('/transactions', payload, options);
    expect(client.post).toHaveBeenCalledExactlyOnceWith('/transactions', payload, options);
    expect(client.patch).toHaveBeenCalledExactlyOnceWith(
      '/transactions/transfer-001',
      {},
      { sessionContext: sessionId, skipRetry: true }
    );
  });
});
