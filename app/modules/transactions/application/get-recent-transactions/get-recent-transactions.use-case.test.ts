import { describe, expect, it, vi } from 'vitest';

import { ApplicationError } from '@shared/application/errors/application.error';
import { GetRecentTransactionsUseCase } from './get-recent-transactions.use-case';

describe('GetRecentTransactionsUseCase', () => {
  it('usa la cartera del titular para recuperar los movimientos', async () => {
    const findWalletId = vi.fn().mockResolvedValue('wallet-001');
    const findRecent = vi.fn().mockResolvedValue([]);
    const useCase = new GetRecentTransactionsUseCase(
      { findRecent, findByIdAndWalletId: vi.fn(), findReceiptByIdAndWalletId: vi.fn() },
      { findWalletId }
    );

    await expect(useCase.execute({ userId: 'user-001', limit: 7 })).resolves.toEqual({
      ok: true,
      value: [],
    });
    expect(findWalletId).toHaveBeenCalledWith('user-001');
    expect(findRecent).toHaveBeenCalledWith('wallet-001', 7);
  });

  it('rechaza límites inválidos y evita consultar movimientos si la cartera no existe', async () => {
    const findWalletId = vi.fn().mockResolvedValue(null);
    const findRecent = vi.fn();
    const useCase = new GetRecentTransactionsUseCase(
      { findRecent, findByIdAndWalletId: vi.fn(), findReceiptByIdAndWalletId: vi.fn() },
      { findWalletId }
    );

    for (const limit of [0, 101, 1.5]) {
      await expect(useCase.execute({ userId: 'user-001', limit })).resolves.toMatchObject({
        ok: false,
        error: { code: 'INVALID_INPUT' },
      });
    }
    expect(findWalletId).not.toHaveBeenCalled();
    await expect(useCase.execute({ userId: 'user-001', limit: 100 })).resolves.toMatchObject({
      ok: false,
      error: { code: 'NOT_FOUND' },
    });
    expect(findRecent).not.toHaveBeenCalled();
  });

  it('conserva el error de aplicación al consultar el repositorio', async () => {
    const error = new ApplicationError('NETWORK_ERROR', 'Fallo de prueba.');
    const useCase = new GetRecentTransactionsUseCase(
      {
        findRecent: vi.fn().mockRejectedValue(error),
        findByIdAndWalletId: vi.fn(),
        findReceiptByIdAndWalletId: vi.fn(),
      },
      { findWalletId: vi.fn().mockResolvedValue('wallet-001') }
    );

    await expect(useCase.execute({ userId: 'user-001', limit: 1 })).resolves.toEqual({
      ok: false,
      error,
    });
  });
});
