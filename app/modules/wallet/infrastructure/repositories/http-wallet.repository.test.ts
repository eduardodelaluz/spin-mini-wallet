import AxiosMockAdapter from 'axios-mock-adapter';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { HttpConfig } from '@config/http/contracts/http-config.interface';
import { createAxiosInstance } from '@shared/infrastructure/http/factories/create-axios-instance';
import { AxiosHttpClient } from '@shared/infrastructure/http/adapters/axios-http-client';
import { DefaultRetryPolicy } from '@shared/infrastructure/http/policies/default-retry-policy';
import { WalletMapper } from '../mappers/wallet.mapper';
import { HttpWalletRepository } from './http-wallet.repository';
import type { AxiosInstance } from 'axios';
import type { Wallet } from '@modules/wallet/domain/entities/wallet.entity';

describe('Repositorio HTTP de carteras', (): void => {
  let mock: AxiosMockAdapter;
  let repository: HttpWalletRepository;
  const config: HttpConfig = {
    baseUrl: 'http://127.0.0.1:4000',
    timeoutMs: 1000,
    requestBudgetMs: 3000,
    maxRetries: 0,
    retryBaseDelayMs: 0,
    retryMaxDelayMs: 0,
    logEnabled: false,
  };
  const wallet = {
    id: 'wallet-001',
    userId: 'user-001',
    balanceInCents: 500000,
    currency: 'MXN',
    transactions: [],
    idempotencyKeys: [],
  };

  beforeEach((): void => {
    const instance: AxiosInstance = createAxiosInstance(config, true);

    mock = new AxiosMockAdapter(instance);

    repository = new HttpWalletRepository(
      new AxiosHttpClient(instance, config, new DefaultRetryPolicy()),
      new WalletMapper()
    );
  });

  afterEach((): void => {
    mock.restore();
  });

  it('debe recuperar el saldo disponible', async (): Promise<void> => {
    mock.onGet('/wallets').reply(200, [wallet]);

    const result: Wallet | null = await repository.findByUserId('user-001');

    expect(result?.balance.cents).toBe(500000);
    expect(mock.history.get[0]?.params).toEqual({
      userId: 'user-001',
    });
  });

  it('debe manejar una cartera inexistente', async (): Promise<void> => {
    mock.onGet('/wallets').reply(200, []);

    expect(await repository.findByUserId('user-001')).toBeNull();
  });

  it('debe rechazar datos externos inválidos', async (): Promise<void> => {
    mock.onGet('/wallets').reply(200, [
      {
        ...wallet,
        balanceInCents: '500000',
      },
    ]);

    await expect(repository.findByUserId('user-001')).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
  });

  it('debe rechazar carteras de otro usuario', async (): Promise<void> => {
    mock.onGet('/wallets').reply(200, [
      {
        ...wallet,
        userId: 'user-002',
      },
    ]);

    await expect(repository.findByUserId('user-001')).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
  });

  it('debe rechazar carteras duplicadas', async (): Promise<void> => {
    mock.onGet('/wallets').reply(200, [
      wallet,
      {
        ...wallet,
        id: 'wallet-002',
      },
    ]);

    await expect(repository.findByUserId('user-001')).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
  });

  it('debe normalizar errores del servicio', async (): Promise<void> => {
    mock.onGet('/wallets').reply(503);

    await expect(repository.findByUserId('user-001')).rejects.toMatchObject({
      code: 'SERVICE_UNAVAILABLE',
    });
  });
});
