import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as receipt, PATCH as acknowledge } from '@/app/api/v1/transactions/[id]/route';
import { GET as status } from '@/app/api/v1/transactions/operations/[key]/route';
import { POST as confirm, PUT as prepare } from '@/app/api/v1/transactions/route';
import { getSessionService } from '@composition/security/get-session-service';
import { getServerHttpClient } from '@composition/http/get-server-http-client';
import {
  getConfirmTransactionUseCase,
  getTransferExecutionAdapter,
} from '@composition/use-cases/get-confirm-transaction-use-case';
import { ConfirmTransactionUseCase } from '@modules/transactions/application/confirm-transaction/confirm-transaction.use-case';
import { HttpTransferExecutionAdapter } from '@modules/transactions/infrastructure/adapters/http-transfer-execution.adapter';
import { HttpWalletAggregateRepository } from '@modules/transactions/infrastructure/repositories/http-wallet-aggregate.repository';
import { IdempotencyService } from '@modules/transactions/infrastructure/services/idempotency.service';
import { InMemoryKeyedLock } from '@shared/infrastructure/concurrency/in-memory-keyed-lock';
import { AxiosHttpClient } from '@shared/infrastructure/http/adapters/axios-http-client';
import { createAxiosInstance } from '@shared/infrastructure/http/factories/create-axios-instance';
import { DefaultRetryPolicy } from '@shared/infrastructure/http/policies/default-retry-policy';
import type { TransactionOutcome } from '@modules/transactions/application/confirm-transaction/types/transaction-outcome.type';
import { createWalletAggregateFixture } from '@tests/fixtures/wallet-aggregate.fixture';

vi.mock('server-only', () => ({}));
vi.mock('@composition/security/get-session-service', () => ({ getSessionService: vi.fn() }));
vi.mock('@composition/http/get-server-http-client', () => ({ getServerHttpClient: vi.fn() }));
vi.mock('@composition/use-cases/get-confirm-transaction-use-case', () => ({
  getConfirmTransactionUseCase: vi.fn(),
  getTransferExecutionAdapter: vi.fn(),
}));

const origin = 'http://localhost:3000';
const key = '550e8400-e29b-41d4-a716-446655440000';
const otherKey = '550e8400-e29b-41d4-a716-446655440001';
const path = '/api/v1/transactions';
const transactionId = 'transfer-001';
const amountInCents = 75000;

/**
 * Obtiene un puerto de loopback efímero para la instancia de pruebas.
 * @returns Puerto disponible.
 */
async function getPort(): Promise<number> {
  const server = createServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  await new Promise<void>((done) => server.close(() => done()));
  if (!address || typeof address === 'string') throw new Error('No se obtuvo un puerto TCP.');
  return address.port;
}

/**
 * Construye una solicitud por cada acción del navegador.
 *
 * @param method - Método HTTP.
 * @param endpoint - Ruta del handler.
 * @param headers - Cabeceras del escenario.
 * @param body - Cuerpo sintético cuando la operación lo requiere.
 * @returns Solicitud para el handler real.
 */
function request(
  method: string,
  endpoint: string,
  headers: Record<string, string> = {},
  body?: unknown
): NextRequest {
  return new NextRequest(origin + endpoint, {
    method,
    headers: {
      origin,
      cookie: 'spin_session=primary',
      'x-session-context': 'session-primary',
      'idempotency-key': key,
      ...headers,
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

describe('Confirmación contra persistencia aislada', () => {
  let directory: string;
  let child: ChildProcess | undefined;
  let baseUrl: string;
  let repository: HttpWalletAggregateRepository;
  let outcome: TransactionOutcome;
  const transfer = { recipientId: 'contact-001', amountInCents };

  /**
   * Inicia un mock real con el mismo archivo durante las recuperaciones.
   *
   * @returns Mock listo para las consultas del BFF.
   */
  async function startMock(): Promise<void> {
    const port = await getPort();
    baseUrl = `http://127.0.0.1:${port}`;
    child = spawn(
      process.execPath,
      [
        resolve('node_modules/json-server/lib/cli/bin.js'),
        join(directory, 'fixture.json'),
        '--host',
        '127.0.0.1',
        '--port',
        String(port),
      ],
      { stdio: 'ignore' }
    );

    for (let attempt = 0; attempt < 100; attempt++) {
      if (child.exitCode !== null) break;
      const response = await fetch(baseUrl + '/wallets').catch(() => null);
      if (response?.ok) return;
      await delay(30);
    }
    throw new Error('El mock aislado no respondió.');
  }

  /**
   * Detiene la instancia temporal para probar la persistencia tras reinicio.
   *
   * @returns Promesa que finaliza al cerrar el proceso.
   */
  async function stopMock(): Promise<void> {
    if (!child || child.exitCode !== null || child.signalCode !== null) return;
    const closed = once(child, 'exit');
    child.kill();
    await closed;
  }

  /**
   * Compone los handlers con transporte y repositorios reales y un resultado fijo.
   */
  function connectBff(): void {
    const config = {
      baseUrl,
      timeoutMs: 2500,
      requestBudgetMs: 3000,
      maxRetries: 0,
      retryBaseDelayMs: 0,
      retryMaxDelayMs: 0,
      logEnabled: false,
    };
    const client = new AxiosHttpClient(
      createAxiosInstance(config, true),
      config,
      new DefaultRetryPolicy()
    );
    vi.mocked(getServerHttpClient).mockReturnValue(client);
    repository = new HttpWalletAggregateRepository(client);
    const adapter = new HttpTransferExecutionAdapter(
      {
        repository,
        recipients: {
          findByIdAndUserId: async (recipientId, userId) =>
            userId === 'user-001' && recipientId === 'contact-001'
              ? { id: recipientId, name: 'Contacto de prueba' }
              : null,
        },
        outcomes: { resolve: async () => outcome },
        idempotency: new IdempotencyService(),
        lock: new InMemoryKeyedLock(),
        idGenerator: { generate: () => transactionId },
        clock: { now: () => new Date('2026-01-01T12:00:00.000Z') },
      },
      true
    );
    vi.mocked(getTransferExecutionAdapter).mockReturnValue(adapter);
    vi.mocked(getConfirmTransactionUseCase).mockReturnValue(new ConfirmTransactionUseCase(adapter));
  }

  beforeEach(async () => {
    vi.stubEnv('APP_ORIGIN', origin);
    vi.stubEnv('SESSION_SECRET', 'fixture-only-session-secret-value-001-not-real');
    vi.stubEnv('SESSION_COOKIE_SECURE', 'false');
    vi.mocked(getSessionService).mockReturnValue({
      create: vi.fn(),
      verify: vi.fn((token: string) =>
        Promise.resolve({
          id: `session-${token}`,
          userId: token === 'other' ? 'user-002' : 'user-001',
          issuedAt: 1767268800,
          expiresAt: 4070952000,
        })
      ),
    });

    outcome = 'success';
    directory = await mkdtemp(join(tmpdir(), 'spin-wallet-confirmation-'));
    await writeFile(
      join(directory, 'fixture.json'),
      JSON.stringify({
        wallets: [
          createWalletAggregateFixture(),
          { ...createWalletAggregateFixture(), id: 'wallet-002', userId: 'user-002' },
        ],
      })
    );
    await startMock();
    connectBff();
  });

  afterEach(async () => {
    await stopMock();
    if (directory) await rm(directory, { recursive: true, force: true });
  });

  it('F01, F04, F05, F16 y F20: confirma una vez, recupera el mismo comprobante y exige reconocerlo', async () => {
    const before = await repository.findByUserId('user-001');
    expect((await prepare(request('PUT', path, {}, transfer))).status).toBe(204);
    const response = await confirm(request('POST', path, {}, transfer));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      data: { transactionId, amountInCents, status: 'confirmed' },
    });
    const after = await repository.findByUserId('user-001');
    expect(after).toMatchObject({ balanceInCents: 425000, version: 2 });
    expect(before).toMatchObject({
      balanceInCents: 500000,
      version: 1,
      transactions: [],
      idempotencyRecords: [],
    });
    expect(after?.transactions).toHaveLength(1);
    expect(after?.idempotencyRecords).toHaveLength(1);

    const replay = await confirm(request('POST', path, {}, transfer));
    expect(replay.status).toBe(200);
    await expect(replay.json()).resolves.toMatchObject({ data: { transactionId } });
    expect(
      (await confirm(request('POST', path, {}, { ...transfer, amountInCents: 1 }))).status
    ).toBe(409);
    expect(await repository.findByUserId('user-001')).toEqual(after);
    const anotherSession = {
      cookie: 'spin_session=new',
      'x-session-context': 'session-new',
      'idempotency-key': otherKey,
    };
    expect((await prepare(request('PUT', path, anotherSession, transfer))).status).toBe(503);

    const receiptPath = path + '/' + transactionId;
    const context = { params: Promise.resolve({ id: transactionId }) };
    expect((await receipt(request('GET', receiptPath), context)).status).toBe(200);
    expect(
      (await receipt(request('GET', receiptPath, { cookie: 'spin_session=other' }), context)).status
    ).toBe(404);
    const otherSession = { cookie: 'spin_session=other', 'x-session-context': 'session-other' };
    expect((await acknowledge(request('PATCH', receiptPath, otherSession), context)).status).toBe(
      404
    );
    expect(await repository.findByUserId('user-002')).toMatchObject({
      balanceInCents: 500000,
      version: 1,
    });
    expect((await acknowledge(request('PATCH', receiptPath), context)).status).toBe(204);
    expect(await repository.findByUserId('user-001')).toEqual({
      ...after,
      confirmationReservation: null,
    });
  });

  it('F08 y F09: preserva el saldo frente a destinatario ajeno, origen externo y sesión distinta', async () => {
    const before = await repository.findByUserId('user-001');
    expect(
      (await prepare(request('PUT', path, { origin: 'https://external.example.test' }, transfer)))
        .status
    ).toBe(403);
    expect((await confirm(request('POST', path, { cookie: '' }, transfer))).status).toBe(401);
    expect(
      (await confirm(request('POST', path, { 'x-session-context': 'session-old' }, transfer)))
        .status
    ).toBe(401);
    expect(await repository.findByUserId('user-001')).toEqual(before);

    const foreign = { ...transfer, recipientId: 'contact-foreign' };
    expect((await prepare(request('PUT', path, {}, foreign))).status).toBe(204);
    expect((await confirm(request('POST', path, {}, foreign))).status).toBe(404);
    expect(await repository.findByUserId('user-001')).toEqual({
      ...before,
      confirmationReservation: null,
    });
  });

  it('F10, F16, F18 y F23: el resultado desconocido mantiene bloqueada la cartera al reiniciar el mock', async () => {
    outcome = 'timeout';
    expect((await prepare(request('PUT', path, {}, transfer))).status).toBe(204);
    expect((await confirm(request('POST', path, {}, transfer))).status).toBe(504);
    const before = await repository.findByUserId('user-001');
    expect(before).toMatchObject({
      version: 1,
      balanceInCents: 500000,
      confirmationReservation: { key, phase: 'executing' },
    });
    await stopMock();
    await startMock();
    connectBff();

    const response = await status(request('GET', path + '/operations/' + key), {
      params: Promise.resolve({ key }),
    });
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ data: { status: 'unknown' } });
    const newSession = {
      cookie: 'spin_session=new',
      'x-session-context': 'session-new',
      'idempotency-key': otherKey,
    };
    expect((await prepare(request('PUT', path, newSession, transfer))).status).toBe(503);
    expect((await confirm(request('POST', path, {}, transfer))).status).toBe(503);
    expect(await repository.findByUserId('user-001')).toEqual(before);
  });
});
