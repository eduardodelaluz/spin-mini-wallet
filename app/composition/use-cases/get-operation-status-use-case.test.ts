import { describe, expect, it, vi } from 'vitest';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { HttpWalletAggregateRepository } from '@modules/transactions/infrastructure/repositories/http-wallet-aggregate.repository';
import { HttpOperationStatusAdapter } from '@modules/transactions/infrastructure/adapters/http-operation-status.adapter';
import { GetOperationStatusUseCase } from '@modules/transactions/application/get-operation-status/get-operation-status.use-case';
import { getOperationStatusUseCase } from './get-operation-status-use-case';

vi.mock('server-only', () => ({}));
vi.mock('@composition/http/get-server-http-client', () => ({
  getServerHttpClient: vi.fn(),
}));
vi.mock('@modules/transactions/infrastructure/repositories/http-wallet-aggregate.repository', {
  spy: true,
});
vi.mock('@modules/transactions/infrastructure/adapters/http-operation-status.adapter', {
  spy: true,
});
vi.mock('@modules/transactions/application/get-operation-status/get-operation-status.use-case', {
  spy: true,
});

describe('getOperationStatusUseCase', (): void => {
  it('debe conectar el adaptador de estado al repositorio', (): void => {
    const httpClient: HttpClient = {
      get: vi.fn<() => Promise<never>>(),
      post: vi.fn<() => Promise<never>>(),
      put: vi.fn<() => Promise<never>>(),
      patch: vi.fn<() => Promise<never>>(),
      delete: vi.fn<() => Promise<never>>(),
      head: vi.fn<() => Promise<never>>(),
    };
    vi.mocked(getServerHttpClient).mockReturnValue(httpClient);

    getOperationStatusUseCase();

    expect(HttpWalletAggregateRepository).toHaveBeenCalledWith(httpClient);
    expect(HttpOperationStatusAdapter).toHaveBeenCalledWith(
      vi.mocked(HttpWalletAggregateRepository).mock.instances[0]
    );
    expect(GetOperationStatusUseCase).toHaveBeenCalledWith(
      vi.mocked(HttpOperationStatusAdapter).mock.instances[0]
    );
  });
});
