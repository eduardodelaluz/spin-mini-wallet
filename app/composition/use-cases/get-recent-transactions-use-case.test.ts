import { describe, expect, it, vi } from 'vitest';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { HttpWalletRepository } from '@modules/wallet/infrastructure/repositories/http-wallet.repository';
import { WalletMapper } from '@modules/wallet/infrastructure/mappers/wallet.mapper';
import { HttpTransactionRepository } from '@modules/transactions/infrastructure/repositories/http-transaction.repository';
import { TransactionMapper } from '@modules/transactions/infrastructure/mappers/transaction.mapper';
import { WalletOwnershipAdapter } from '@modules/transactions/infrastructure/adapters/wallet-ownership.adapter';
import { GetRecentTransactionsUseCase } from '@modules/transactions/application/get-recent-transactions/get-recent-transactions.use-case';
import { getRecentTransactionsUseCase } from './get-recent-transactions-use-case';

vi.mock('server-only', () => ({}));
vi.mock('@composition/http/get-server-http-client', () => ({
  getServerHttpClient: vi.fn(),
}));
vi.mock('@modules/wallet/infrastructure/repositories/http-wallet.repository', { spy: true });
vi.mock('@modules/transactions/infrastructure/repositories/http-transaction.repository', {
  spy: true,
});
vi.mock('@modules/transactions/infrastructure/adapters/wallet-ownership.adapter', { spy: true });
vi.mock(
  '@modules/transactions/application/get-recent-transactions/get-recent-transactions.use-case',
  { spy: true }
);

describe('getRecentTransactionsUseCase', (): void => {
  it('debe compartir el cliente HTTP entre los repositorios', (): void => {
    const httpClient: HttpClient = {
      get: vi.fn<() => Promise<never>>(),
      post: vi.fn<() => Promise<never>>(),
      put: vi.fn<() => Promise<never>>(),
      patch: vi.fn<() => Promise<never>>(),
      delete: vi.fn<() => Promise<never>>(),
      head: vi.fn<() => Promise<never>>(),
    };
    vi.mocked(getServerHttpClient).mockReturnValue(httpClient);

    getRecentTransactionsUseCase();

    expect(getServerHttpClient).toHaveBeenCalledOnce();
    expect(HttpWalletRepository).toHaveBeenCalledWith(httpClient, expect.any(WalletMapper));
    expect(HttpTransactionRepository).toHaveBeenCalledWith(
      httpClient,
      expect.any(TransactionMapper)
    );
    expect(WalletOwnershipAdapter).toHaveBeenCalledWith(
      vi.mocked(HttpWalletRepository).mock.instances[0]
    );
    expect(GetRecentTransactionsUseCase).toHaveBeenCalledWith(
      vi.mocked(HttpTransactionRepository).mock.instances[0],
      vi.mocked(WalletOwnershipAdapter).mock.instances[0]
    );
  });
});
