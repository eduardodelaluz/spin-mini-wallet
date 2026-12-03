import AxiosMockAdapter from 'axios-mock-adapter';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AxiosInstance, AxiosRequestConfig } from 'axios';

import type { HttpConfig } from '@config/http/contracts/http-config.interface';
import { AxiosHttpClient } from '@shared/infrastructure/http/adapters/axios-http-client';
import { createAxiosInstance } from '@shared/infrastructure/http/factories/create-axios-instance';
import { DefaultRetryPolicy } from '@shared/infrastructure/http/policies/default-retry-policy';
import { InMemoryKeyedLock } from '@shared/infrastructure/concurrency/in-memory-keyed-lock';
import { createWalletAggregateFixture } from '@tests/fixtures/wallet-aggregate.fixture';
import type { ConfirmTransactionInput } from '../../application/confirm-transaction/contracts/confirm-transaction-input.interface';
import type { TransactionOutcomeProvider } from '../../application/ports/transaction-outcome-provider.port';
import type { WalletAggregateDto } from '../dto/wallet-aggregate.dto';
import type { WalletUpdateDto } from '../dto/wallet-update.dto';
import { HttpWalletAggregateRepository } from '../repositories/http-wallet-aggregate.repository';
import { IdempotencyService } from '../services/idempotency.service';
import { HttpTransferExecutionAdapter } from './http-transfer-execution.adapter';
import type { TransactionRecipient } from '@modules/transactions/application/confirm-transaction/contracts/transaction-recipient.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { TransactionReceipt } from '@modules/transactions/application/confirm-transaction/contracts/transaction-receipt.interface';
import type { OperationError } from '@shared/application/types/operation-error.type';

vi.mock('server-only', () => ({}));

describe('Ejecución financiera mediante HTTP', (): void => {
  let mock: AxiosMockAdapter;
  let adapter: HttpTransferExecutionAdapter;
  let wallet: WalletAggregateDto;
  let sequence: number;
  const outcomes = {
    resolve: vi.fn<TransactionOutcomeProvider['resolve']>(),
  } satisfies TransactionOutcomeProvider;
  const config: HttpConfig = {
    baseUrl: 'http://127.0.0.1:4000',
    timeoutMs: 1000,
    requestBudgetMs: 3000,
    maxRetries: 0,
    retryBaseDelayMs: 0,
    retryMaxDelayMs: 0,
    logEnabled: false,
  };
  const input: ConfirmTransactionInput = {
    userId: 'user-001',
    recipientId: 'contact-001',
    amountInCents: 75000,
    idempotencyKey: '550e8400-e29b-41d4-a716-446655440000',
  };

  beforeEach((): void => {
    wallet = createWalletAggregateFixture();
    sequence = 0;
    outcomes.resolve.mockReset();
    outcomes.resolve.mockResolvedValue('success');
    const instance: AxiosInstance = createAxiosInstance(config, true);

    mock = new AxiosMockAdapter(instance);

    const client = new AxiosHttpClient(instance, config, new DefaultRetryPolicy());

    mock.onGet('/wallets').reply((): [number, WalletAggregateDto[]] => [200, [wallet]]);
    mock
      .onPatch('/wallets/wallet-001')
      .reply((request: AxiosRequestConfig): [number, WalletAggregateDto] => {
        const update = JSON.parse(String(request.data)) as WalletUpdateDto;

        wallet = {
          ...wallet,
          ...update,
        };

        return [200, wallet];
      });

    adapter = new HttpTransferExecutionAdapter({
      repository: new HttpWalletAggregateRepository(client),
      recipients: {
        findByIdAndUserId: async (): Promise<TransactionRecipient> => ({
          id: 'contact-001',
          name: 'Ana Martínez',
        }),
      },
      outcomes,
      idempotency: new IdempotencyService(),
      lock: new InMemoryKeyedLock(),
      idGenerator: {
        generate: (): string => `transaction-${++sequence}`,
      },
      clock: {
        now: (): Date => new Date('2026-01-15T12:00:00.000Z'),
      },
    });
  });

  afterEach((): void => {
    mock.restore();
  });

  it('debe devolver NOT_FOUND cuando la búsqueda no devuelve carteras', async (): Promise<void> => {
    mock.onGet('/wallets').reply(200, []);

    expect(await adapter.execute(input)).toMatchObject({
      ok: false,
      error: { code: 'NOT_FOUND' },
    });
    expect(mock.history.patch).toHaveLength(0);
  });

  it.each(['missing', 'invalid', 'duplicate'] as const)(
    'debe rechazar registros de idempotencia inválidos: %s',
    async (scenario): Promise<void> => {
      const record = {
        key: input.idempotencyKey,
        fingerprint: 'a'.repeat(64),
        transactionId: 'transaction-1',
        createdAt: '2026-01-15T12:00:00.000Z',
      };
      const records = {
        missing: undefined,
        invalid: [{ ...record, fingerprint: 'invalid' }],
        duplicate: [record, record],
      };

      mock.onGet('/wallets').reply(200, [{ ...wallet, idempotencyRecords: records[scenario] }]);

      expect(await adapter.execute(input)).toMatchObject({
        ok: false,
        error: { code: 'INVALID_RESPONSE' },
      });
      expect(mock.history.patch).toHaveLength(0);
    }
  );

  it('debe confirmar y descontar el saldo', async (): Promise<void> => {
    const result: Result<TransactionReceipt, OperationError> = await adapter.execute(input);

    expect(result.ok).toBe(true);
    expect(wallet.balanceInCents).toBe(425000);
    expect(wallet.transactions).toHaveLength(1);
    expect(wallet.idempotencyRecords).toHaveLength(1);
    expect(wallet.version).toBe(2);
    expect(mock.history.patch).toHaveLength(1);
  });

  it('debe recuperar el comprobante sin duplicar cargos', async (): Promise<void> => {
    const first: Result<TransactionReceipt, OperationError> = await adapter.execute(input);
    const second: Result<TransactionReceipt, OperationError> = await adapter.execute(input);

    expect(first.ok).toBe(true);
    expect(second).toEqual(first);
    expect(wallet.balanceInCents).toBe(425000);
    expect(mock.history.patch).toHaveLength(1);
    expect(outcomes.resolve).toHaveBeenCalledTimes(1);
  });

  it('debe rechazar una clave reutilizada con otro monto', async (): Promise<void> => {
    await adapter.execute(input);

    const result: Result<TransactionReceipt, OperationError> = await adapter.execute({
      ...input,
      amountInCents: 90000,
    });

    expect(result).toMatchObject({
      ok: false,
      error: {
        code: 'IDEMPOTENCY_CONFLICT',
      },
    });
    expect(mock.history.patch).toHaveLength(1);
  });

  it('debe validar el saldo antes de simular escenarios', async (): Promise<void> => {
    const result: Result<TransactionReceipt, OperationError> = await adapter.execute({
      ...input,
      amountInCents: 600000,
    });

    expect(result).toMatchObject({
      ok: false,
      error: {
        code: 'INSUFFICIENT_FUNDS',
      },
    });
    expect(outcomes.resolve).not.toHaveBeenCalled();
    expect(mock.history.patch).toHaveLength(0);
  });

  it.each([
    ['network-error', 'NETWORK_ERROR'],
    ['insufficient-funds', 'INSUFFICIENT_FUNDS'],
    ['timeout', 'TIMEOUT'],
    ['unknown-error', 'UNKNOWN_ERROR'],
  ] as const)('debe manejar %s sin modificar el saldo', async (outcome, code): Promise<void> => {
    outcomes.resolve.mockResolvedValue(outcome);

    const result: Result<TransactionReceipt, OperationError> = await adapter.execute(input);

    expect(result).toMatchObject({
      ok: false,
      error: { code },
    });
    expect(wallet.balanceInCents).toBe(500000);
    expect(wallet.transactions).toHaveLength(0);
    expect(mock.history.patch).toHaveLength(0);
  });

  it('debe permitir reintentar un error previo al débito', async (): Promise<void> => {
    outcomes.resolve.mockResolvedValueOnce('network-error').mockResolvedValueOnce('success');

    const first: Result<TransactionReceipt, OperationError> = await adapter.execute(input);
    const second: Result<TransactionReceipt, OperationError> = await adapter.execute(input);

    expect(first.ok).toBe(false);
    expect(second.ok).toBe(true);
    expect(wallet.balanceInCents).toBe(425000);
    expect(mock.history.patch).toHaveLength(1);
  });

  it('debe serializar transferencias concurrentes', async (): Promise<void> => {
    const results: Result<TransactionReceipt, OperationError>[] = await Promise.all([
      adapter.execute({
        ...input,
        amountInCents: 400000,
      }),
      adapter.execute({
        ...input,
        amountInCents: 400000,
        idempotencyKey: '550e8400-e29b-41d4-a716-446655440001',
      }),
    ]);

    expect(
      results.filter((result: Result<TransactionReceipt, OperationError>) => result.ok)
    ).toHaveLength(1);
    expect(wallet.balanceInCents).toBe(100000);
    expect(wallet.transactions).toHaveLength(1);
  });

  it('debe proteger confirmaciones simultáneas duplicadas', async (): Promise<void> => {
    const [first, second] = await Promise.all([adapter.execute(input), adapter.execute(input)]);

    expect(first?.ok).toBe(true);
    expect(second).toEqual(first);
    expect(wallet.balanceInCents).toBe(425000);
    expect(mock.history.patch).toHaveLength(1);
  });

  it('debe reconciliar una escritura con respuesta perdida', async (): Promise<void> => {
    mock.resetHandlers();
    mock.onGet('/wallets').reply((): [number, WalletAggregateDto[]] => [200, [wallet]]);
    mock.onPatch('/wallets/wallet-001').reply((request: AxiosRequestConfig): [number] => {
      const update = JSON.parse(String(request.data)) as WalletUpdateDto;

      wallet = {
        ...wallet,
        ...update,
      };

      return [504];
    });

    const result: Result<TransactionReceipt, OperationError> = await adapter.execute(input);

    expect(result.ok).toBe(true);
    expect(wallet.balanceInCents).toBe(425000);
    expect(mock.history.patch).toHaveLength(1);
  });

  it('debe devolver resultado incierto cuando no puede reconciliar', async (): Promise<void> => {
    mock.resetHandlers();
    mock.onGet('/wallets').reply((): [number, WalletAggregateDto[]] => [200, [wallet]]);
    mock.onPatch('/wallets/wallet-001').timeout();

    const result: Result<TransactionReceipt, OperationError> = await adapter.execute(input);

    expect(result).toMatchObject({
      ok: false,
      error: {
        code: 'TRANSACTION_OUTCOME_UNKNOWN',
        retryable: false,
      },
    });
    expect(mock.history.patch).toHaveLength(1);
  });
});
