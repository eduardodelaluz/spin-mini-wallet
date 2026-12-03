import { describe, expect, it, vi } from 'vitest';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { HttpWalletAggregateRepository } from '@modules/transactions/infrastructure/repositories/http-wallet-aggregate.repository';
import { HttpContactRepository } from '@modules/contacts/infrastructure/repositories/http-contact.repository';
import { HttpTransferExecutionAdapter } from '@modules/transactions/infrastructure/adapters/http-transfer-execution.adapter';
import { ConfirmTransactionUseCase } from '@modules/transactions/application/confirm-transaction/confirm-transaction.use-case';
import { getConfirmTransactionUseCase } from './get-confirm-transaction-use-case';

vi.mock('server-only', () => ({}));
vi.mock('@composition/http/get-server-http-client', () => ({
  getServerHttpClient: vi.fn(),
}));
vi.mock('@modules/transactions/infrastructure/repositories/http-wallet-aggregate.repository', {
  spy: true,
});
vi.mock('@modules/contacts/infrastructure/repositories/http-contact.repository', { spy: true });
vi.mock('@modules/transactions/infrastructure/adapters/http-transfer-execution.adapter', {
  spy: true,
});
vi.mock('@modules/transactions/application/confirm-transaction/confirm-transaction.use-case', {
  spy: true,
});

describe('getConfirmTransactionUseCase', (): void => {
  it('debe conectar el adaptador y compartir el bloqueo entre instancias', (): void => {
    const httpClient: HttpClient = {
      get: vi.fn<() => Promise<never>>(),
      post: vi.fn<() => Promise<never>>(),
      put: vi.fn<() => Promise<never>>(),
      patch: vi.fn<() => Promise<never>>(),
      delete: vi.fn<() => Promise<never>>(),
      head: vi.fn<() => Promise<never>>(),
    };
    vi.mocked(getServerHttpClient).mockReturnValue(httpClient);

    const first: ConfirmTransactionUseCase = getConfirmTransactionUseCase();
    const second: ConfirmTransactionUseCase = getConfirmTransactionUseCase();

    expect(first).not.toBe(second);
    expect(HttpWalletAggregateRepository).toHaveBeenNthCalledWith(1, httpClient);
    expect(HttpWalletAggregateRepository).toHaveBeenNthCalledWith(2, httpClient);
    expect(HttpContactRepository).toHaveBeenNthCalledWith(1, httpClient, expect.anything());

    const [firstCall, secondCall] = vi.mocked(HttpTransferExecutionAdapter).mock.calls;

    expect(firstCall?.[0]).toMatchObject({
      repository: vi.mocked(HttpWalletAggregateRepository).mock.instances[0],
    });
    expect(firstCall?.[0].lock).toBeDefined();
    expect(firstCall?.[0].lock).toBe(secondCall?.[0].lock);

    const [firstAdapter, secondAdapter] = vi.mocked(HttpTransferExecutionAdapter).mock.instances;

    expect(ConfirmTransactionUseCase).toHaveBeenNthCalledWith(1, firstAdapter);
    expect(ConfirmTransactionUseCase).toHaveBeenNthCalledWith(2, secondAdapter);
  });
});
