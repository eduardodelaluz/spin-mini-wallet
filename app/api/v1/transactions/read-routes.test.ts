import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getSessionService } from '@composition/security/get-session-service';
import { getOperationStatusUseCase } from '@composition/use-cases/get-operation-status-use-case';
import { getTransactionReceiptUseCase } from '@composition/use-cases/get-transaction-receipt-use-case';
import { getMovementsUseCase } from '@composition/use-cases/get-movements-use-case';
import { GetOperationStatusUseCase } from '@modules/transactions/application/get-operation-status/get-operation-status.use-case';
import { ApplicationError } from '@shared/application/errors/application.error';
import { failure } from '@shared/domain/result/failure';
import { success } from '@shared/domain/result/success';
import { GET as receipt } from './[id]/route';
import { GET as operation } from './operations/[key]/route';
import { GET as movements } from '../wallet/movements/route';

vi.mock('server-only', () => ({}));
vi.mock('@composition/security/get-session-service', () => ({ getSessionService: vi.fn() }));
vi.mock('@composition/use-cases/get-operation-status-use-case', () => ({
  getOperationStatusUseCase: vi.fn(),
}));
vi.mock('@composition/use-cases/get-transaction-receipt-use-case', () => ({
  getTransactionReceiptUseCase: vi.fn(),
}));
vi.mock('@composition/use-cases/get-movements-use-case', () => ({ getMovementsUseCase: vi.fn() }));

const origin = 'http://localhost:3000';
const userId = 'user-001';
const id = 'transfer-001';
const key = '550e8400-e29b-41d4-a716-446655440000';
const findStatus = vi.fn();
const executeReceipt = vi.fn<ReturnType<typeof getTransactionReceiptUseCase>['execute']>();
const executeMovements = vi.fn<ReturnType<typeof getMovementsUseCase>['execute']>();

/**
 * Crea una solicitud de lectura para el titular de prueba.
 *
 * @param path - Ruta HTTP y parámetros.
 * @param authenticated - Indica si el navegador incluye la cookie.
 * @returns Solicitud para el handler real.
 */
function request(path: string, authenticated = true): NextRequest {
  return new NextRequest(
    origin + path,
    authenticated ? { headers: { cookie: 'spin_session=synthetic-session' } } : {}
  );
}

describe('Rutas autenticadas de lectura financiera', () => {
  beforeEach(() => {
    vi.stubEnv('APP_ORIGIN', origin);
    vi.stubEnv('SESSION_SECRET', 'fixture-only-session-secret-value-001-not-real');
    vi.stubEnv('SESSION_COOKIE_SECURE', 'false');
    vi.mocked(getSessionService).mockReturnValue({
      create: vi.fn(),
      verify: vi.fn().mockResolvedValue({
        id: 'session-001',
        userId,
        issuedAt: 1767268800,
        expiresAt: 4070952000,
      }),
    });
    findStatus.mockReset().mockResolvedValue({ status: 'unknown' });
    executeReceipt
      .mockReset()
      .mockResolvedValue(failure(new ApplicationError('NOT_FOUND', 'Recurso no disponible.')));
    executeMovements.mockReset().mockResolvedValue(success([]));
    vi.mocked(getOperationStatusUseCase).mockReturnValue(
      new GetOperationStatusUseCase({ find: findStatus })
    );
    vi.mocked(getTransactionReceiptUseCase).mockReturnValue({ execute: executeReceipt });
    vi.mocked(getMovementsUseCase).mockReturnValue({ execute: executeMovements });
  });

  it('consulta una operación desconocida por clave y por titular', async () => {
    const response = await operation(request('/api/v1/transactions/operations/' + key), {
      params: Promise.resolve({ key }),
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ data: { status: 'unknown' } });
    expect(findStatus).toHaveBeenCalledExactlyOnceWith({ userId, idempotencyKey: key });
  });

  it('preserva la autorización y el problema público del comprobante ausente', async () => {
    const context = { params: Promise.resolve({ id }) };
    const path = '/api/v1/transactions/' + id;
    const unauthorized = await receipt(request(path, false), context);
    expect(unauthorized.status).toBe(401);
    expect(executeReceipt).not.toHaveBeenCalled();

    const missing = await receipt(request(path), context);
    expect(missing.status).toBe(404);
    await expect(missing.json()).resolves.toMatchObject({ code: 'NOT_FOUND' });
    expect(executeReceipt).toHaveBeenCalledExactlyOnceWith({ userId, transactionId: id });
  });

  it('valida el límite de movimientos antes de delegar y toma al titular de la sesión', async () => {
    expect((await movements(request('/api/v1/wallet/movements?limit=51'))).status).toBe(422);
    expect(executeMovements).not.toHaveBeenCalled();

    const response = await movements(request('/api/v1/wallet/movements?limit=5&userId=user-other'));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ data: [] });
    expect(executeMovements).toHaveBeenCalledExactlyOnceWith({ userId, limit: 5 });
  });
});
