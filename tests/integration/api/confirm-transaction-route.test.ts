import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { success } from '@shared/domain/result/success';
import { failure } from '@shared/domain/result/failure';
import { DomainError } from '@shared/domain/errors/domain.error';
import { POST } from '@/app/api/v1/transactions/route';

vi.mock('server-only', () => ({}));

const mocks = vi.hoisted(() => ({
  execute: vi.fn(),
  verify: vi.fn(),
}));

vi.mock('@config/security/get-session-config', () => ({
  getSessionConfig: () => ({
    origin: 'http://localhost:3000',
    secret: 'a'.repeat(43),
    ttlSeconds: 3600,
    secureCookie: false,
  }),
}));

vi.mock('@composition/security/get-session-service', () => ({
  getSessionService: () => ({
    verify: mocks.verify,
  }),
}));

vi.mock('@composition/use-cases/get-confirm-transaction-use-case', () => ({
  getConfirmTransactionUseCase: () => ({
    execute: mocks.execute,
  }),
}));

describe('API de confirmación de transferencias', (): void => {
  const origin = 'http://localhost:3000';
  const key = '550e8400-e29b-41d4-a716-446655440000';
  const body = {
    recipientId: 'contact-001',
    amountInCents: 75000,
  };

  beforeEach((): void => {
    vi.resetAllMocks();

    mocks.verify.mockResolvedValue({
      id: 'session-001',
      userId: 'user-001',
      issuedAt: 1000,
      expiresAt: 4600,
    });
    mocks.execute.mockResolvedValue(
      success({
        transactionId: 'transaction-001',
        recipientName: 'Ana Martínez',
        amountInCents: 75000,
        currency: 'MXN',
        status: 'confirmed',
        confirmedAt: '2026-01-15T12:00:00.000Z',
      })
    );
  });

  it('debe confirmar una solicitud válida', async (): Promise<void> => {
    const request = new NextRequest(`${origin}/api/v1/transactions`, {
      method: 'POST',
      headers: {
        Origin: origin,
        Cookie: 'spin_session=valid-token',
        'X-Session-Context': 'session-001',
        'Content-Type': 'application/json',
        'Idempotency-Key': key,
      },
      body: JSON.stringify(body),
    });
    const response: NextResponse<unknown> = await POST(request);

    expect(response.status).toBe(200);
    expect(mocks.execute).toHaveBeenCalledExactlyOnceWith({
      ...body,
      userId: 'user-001',
      idempotencyKey: key,
    });
  });

  it('debe rechazar solicitudes sin sesión', async (): Promise<void> => {
    const request = new NextRequest(`${origin}/api/v1/transactions`, {
      method: 'POST',
      headers: {
        Origin: origin,
        'Content-Type': 'application/json',
        'Idempotency-Key': key,
      },
      body: JSON.stringify(body),
    });
    const response: NextResponse<unknown> = await POST(request);

    expect(response.status).toBe(401);
    expect(mocks.execute).not.toHaveBeenCalled();
  });

  it.each([{}, { 'X-Session-Context': 'session-previous' }])(
    'rechaza un contexto de sesión ausente u obsoleto',
    async (context): Promise<void> => {
      const request = new NextRequest(`${origin}/api/v1/transactions`, {
        method: 'POST',
        headers: {
          Origin: origin,
          Cookie: 'spin_session=valid-token',
          'Content-Type': 'application/json',
          'Idempotency-Key': key,
          ...context,
        },
        body: JSON.stringify(body),
      });
      const response = await POST(request);

      expect(response.status).toBe(401);
      expect(mocks.execute).not.toHaveBeenCalled();
    }
  );

  it('debe impedir suplantación del propietario', async (): Promise<void> => {
    const request = new NextRequest(`${origin}/api/v1/transactions`, {
      method: 'POST',
      headers: {
        Origin: origin,
        Cookie: 'spin_session=valid-token',
        'X-Session-Context': 'session-001',
        'Content-Type': 'application/json',
        'Idempotency-Key': key,
      },
      body: JSON.stringify({
        ...body,
        userId: 'user-002',
      }),
    });
    const response: NextResponse<unknown> = await POST(request);

    expect(response.status).toBe(422);
    expect(mocks.execute).not.toHaveBeenCalled();
  });

  it('debe rechazar solicitudes de origen externo', async (): Promise<void> => {
    const request = new NextRequest(`${origin}/api/v1/transactions`, {
      method: 'POST',
      headers: {
        Origin: 'https://external.example.com',
        Cookie: 'spin_session=valid-token',
        'X-Session-Context': 'session-001',
        'Content-Type': 'application/json',
        'Idempotency-Key': key,
      },
      body: JSON.stringify(body),
    });
    const response: NextResponse<unknown> = await POST(request);

    expect(response.status).toBe(403);
    expect(mocks.execute).not.toHaveBeenCalled();
  });

  it('debe representar errores de negocio', async (): Promise<void> => {
    mocks.execute.mockResolvedValue(
      failure(new DomainError('INSUFFICIENT_FUNDS', 'Saldo insuficiente'))
    );

    const request = new NextRequest(`${origin}/api/v1/transactions`, {
      method: 'POST',
      headers: {
        Origin: origin,
        Cookie: 'spin_session=valid-token',
        'X-Session-Context': 'session-001',
        'Content-Type': 'application/json',
        'Idempotency-Key': key,
      },
      body: JSON.stringify(body),
    });
    const response: NextResponse<unknown> = await POST(request);

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({
      code: 'INSUFFICIENT_FUNDS',
    });
  });
});
