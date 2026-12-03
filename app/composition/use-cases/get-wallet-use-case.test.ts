import { describe, expect, it, vi } from 'vitest';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { HttpWalletRepository } from '@modules/wallet/infrastructure/repositories/http-wallet.repository';
import { WalletMapper } from '@modules/wallet/infrastructure/mappers/wallet.mapper';
import { getWalletUseCase } from './get-wallet-use-case';
import type { Result } from '@shared/domain/result/result.type';
import type { Wallet } from '@modules/wallet/domain/entities/wallet.entity';
import type { OperationError } from '@shared/application/types/operation-error.type';

vi.mock('server-only', () => ({}));
vi.mock('@composition/http/get-server-http-client', () => ({
  getServerHttpClient: vi.fn(),
}));
vi.mock('@modules/wallet/infrastructure/repositories/http-wallet.repository', { spy: true });

describe('getWalletUseCase', (): void => {
  it('debe conectar el repositorio y consultar la cartera', async (): Promise<void> => {
    const httpClient: HttpClient = {
      get: vi.fn<() => Promise<never>>(),
      post: vi.fn<() => Promise<never>>(),
      put: vi.fn<() => Promise<never>>(),
      patch: vi.fn<() => Promise<never>>(),
      delete: vi.fn<() => Promise<never>>(),
      head: vi.fn<() => Promise<never>>(),
    };
    vi.spyOn(httpClient, 'get').mockResolvedValue({
      data: [],
      status: 200,
      correlationId: 'test',
      attempts: 1,
      durationMs: 0,
    });
    vi.mocked(getServerHttpClient).mockReturnValue(httpClient);

    const result: Result<Wallet, OperationError> = await getWalletUseCase().execute('user-001');

    expect(result).toMatchObject({ ok: false, error: { code: 'NOT_FOUND' } });
    expect(httpClient.get).toHaveBeenCalledWith('/wallets', { params: { userId: 'user-001' } });
    expect(HttpWalletRepository).toHaveBeenCalledWith(httpClient, expect.any(WalletMapper));
  });
});
