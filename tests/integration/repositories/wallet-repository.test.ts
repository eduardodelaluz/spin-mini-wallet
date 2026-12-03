import { describe, expect, it } from 'vitest';

import type { HttpConfig } from '@config/http/contracts/http-config.interface';
import { createAxiosInstance } from '@shared/infrastructure/http/factories/create-axios-instance';
import { AxiosHttpClient } from '@shared/infrastructure/http/adapters/axios-http-client';
import { DefaultRetryPolicy } from '@shared/infrastructure/http/policies/default-retry-policy';
import { WalletMapper } from '@modules/wallet/infrastructure/mappers/wallet.mapper';
import { HttpWalletRepository } from '@modules/wallet/infrastructure/repositories/http-wallet.repository';
import { GetWalletUseCase } from '@modules/wallet/application/get-wallet/get-wallet.use-case';
import type { Result } from '@shared/domain/result/result.type';
import { Wallet } from '@modules/wallet/domain/entities/wallet.entity';
import type { OperationError } from '@shared/application/types/operation-error.type';

describe.skipIf(process.env.RUN_MOCK_INTEGRATION !== 'true')(
  'Integración de cartera con JSON Server',
  (): void => {
    const config: HttpConfig = {
      baseUrl: process.env.MOCK_API_BASE_URL ?? 'http://127.0.0.1:4100',
      timeoutMs: 3000,
      requestBudgetMs: 5000,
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
    const repository = new HttpWalletRepository(client, new WalletMapper());
    const useCase = new GetWalletUseCase(repository);

    it('debe recuperar la cartera del usuario demo', async (): Promise<void> => {
      const result: Result<Wallet, OperationError> = await useCase.execute('user-001');

      expect(result.ok).toBe(true);

      if (result.ok) {
        expect(result.value.id).toBe('wallet-001');
        expect(result.value.userId).toBe('user-001');
        expect(result.value.balance.cents).toBeGreaterThanOrEqual(0);
      }
    });

    it('debe manejar usuarios sin cartera', async (): Promise<void> => {
      const result: Result<Wallet, OperationError> = await useCase.execute('non-existent-user');

      expect(result).toMatchObject({
        ok: false,
        error: {
          code: 'NOT_FOUND',
        },
      });
    });
  }
);
