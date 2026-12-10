import AxiosMockAdapter from 'axios-mock-adapter';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { getBrowserHttpConfig } from '@config/http/get-browser-http-config';
import { AxiosHttpClient } from '@shared/infrastructure/http/adapters/axios-http-client';
import { createAxiosInstance } from '@shared/infrastructure/http/factories/create-axios-instance';
import { DefaultRetryPolicy } from '@shared/infrastructure/http/policies/default-retry-policy';
import { createHttpTransactionConfirmationGateway } from './http-transaction-confirmation.gateway';

const key = '550e8400-e29b-41d4-a716-446655440000';
const input = {
  idempotencyKey: key,
  recipientId: 'contact-001',
  amountInCents: 123,
  sessionId: 'session-001',
};
const receipt = {
  transactionId: 'transfer-001',
  recipientName: 'Contacto de prueba',
  amountInCents: input.amountInCents,
  currency: 'MXN',
  confirmedAt: '2026-01-01T12:00:00.000Z',
  status: 'confirmed',
};
const envelope = { data: receipt, meta: { requestId: key } };

describe('Gateway HTTP de confirmación', () => {
  const config = getBrowserHttpConfig();
  const axios = createAxiosInstance(config, false);
  const gateway = createHttpTransactionConfirmationGateway(
    new AxiosHttpClient(axios, config, new DefaultRetryPolicy())
  );
  let adapter: AxiosMockAdapter;

  beforeEach(() => {
    adapter = new AxiosMockAdapter(axios);
    adapter.onPut('/transactions').reply(204);
  });
  afterEach(() => adapter.restore());

  it('F01 y F22: reserva primero, valida el sobre y envía un POST con la misma clave y sesión', async () => {
    adapter.onPost('/transactions').reply(200, envelope);
    await expect(gateway.confirm(input)).resolves.toEqual({ status: 'confirmed', receipt });
    expect(adapter.history.map(({ method }) => method)).toEqual(['put', 'post']);
    for (const request of adapter.history) {
      expect(request.headers).toMatchObject({
        'Idempotency-Key': key,
        'X-Session-Context': input.sessionId,
      });
      expect(JSON.parse(String(request.data))).toEqual({
        recipientId: input.recipientId,
        amountInCents: input.amountInCents,
      });
    }
  });

  it('F10: no envía el POST si el resultado de la reserva es incierto', async () => {
    adapter.onPut('/transactions').timeout();
    await expect(gateway.confirm(input)).resolves.toEqual({ status: 'uncertain' });
    expect(adapter.history.map(({ method }) => method)).toEqual(['put']);
  });

  it.each(['timeout', 'network', 'server', 'bad-envelope', 'wrong-amount'] as const)(
    'F10–F13: conserva la incertidumbre ante %s y no reenvía el POST',
    async (scenario) => {
      const post = adapter.onPost('/transactions');
      switch (scenario) {
        case 'timeout':
          post.timeout();
          break;
        case 'network':
          post.networkError();
          break;
        case 'server':
          post.reply(503);
          break;
        case 'bad-envelope':
          post.reply(200, { data: { ...receipt, amountInCents: '123' }, meta: { requestId: key } });
          break;
        case 'wrong-amount':
          post.reply(200, { ...envelope, data: { ...receipt, amountInCents: 124 } });
      }
      await expect(gateway.confirm(input)).resolves.toEqual({ status: 'uncertain' });
      expect(adapter.history.post).toHaveLength(1);
      expect(adapter.history.post[0]?.headers).toMatchObject({ 'Idempotency-Key': key });
    }
  );

  it.each([
    [409, 'INSUFFICIENT_FUNDS', 'rejected'],
    [404, 'NOT_FOUND', 'rejected'],
    [409, 'IDEMPOTENCY_CONFLICT', 'uncertain'],
    [409, 'INVALID_TRANSACTION_STATE', 'uncertain'],
    [500, 'INSUFFICIENT_FUNDS', 'uncertain'],
  ] as const)(
    'F07, F08 y F24: clasifica el Problem Details %s %s',
    async (status, code, expected) => {
      adapter.onPost('/transactions').reply(
        status,
        {
          type: `urn:spin-mini-wallet:problem:${code.toLowerCase().replaceAll('_', '-')}`,
          title: 'Resultado de prueba',
          status,
          detail: 'Detalle sintético.',
          instance: '/api/v1/transactions',
          retryable: false,
          requestId: key,
          code,
        },
        { 'content-type': 'application/problem+json' }
      );
      await expect(gateway.confirm(input)).resolves.toMatchObject({ status: expected });
    }
  );

  it('verifica la sesión e identifica un reconocimiento válido', async () => {
    adapter
      .onGet('/auth/session')
      .replyOnce(401)
      .onGet('/auth/session')
      .reply(200, {
        data: { user: { id: 'user-001', name: 'Usuario sintético' }, expiresAt: 4070952000 },
        meta: { requestId: key },
      });
    adapter
      .onPatch('/transactions/transfer-001')
      .replyOnce(200)
      .onPatch('/transactions/transfer-001')
      .reply(204);
    await expect(gateway.isCurrentSession(input.sessionId)).resolves.toBe(false);
    await expect(gateway.isCurrentSession(input.sessionId)).resolves.toBe(true);
    await expect(gateway.acknowledge(receipt.transactionId, input.sessionId)).rejects.toThrow();
    await expect(
      gateway.acknowledge(receipt.transactionId, input.sessionId)
    ).resolves.toBeUndefined();
  });
});
