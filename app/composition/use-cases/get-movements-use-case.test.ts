import type { Mock } from 'vitest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getRecentTransactionsUseCase } from '@composition/use-cases/get-recent-transactions-use-case';
import { GetRecentTransactionsUseCase } from '@modules/transactions/application/get-recent-transactions/get-recent-transactions.use-case';
import { getMovementsUseCase } from './get-movements-use-case';
import type { UseCase } from '@shared/application/contracts/use-case.interface';
import type { GetRecentTransactionsInput } from '@modules/transactions/application/get-recent-transactions/contracts/get-recent-transactions-input.interface';
import type { Transaction } from '@modules/transactions/domain/entities/transaction.entity';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { Result } from '@shared/domain/result/result.type';

vi.mock('server-only', () => ({}));
vi.mock('@composition/use-cases/get-recent-transactions-use-case', () => ({
  getRecentTransactionsUseCase: vi.fn(),
}));

describe('getMovementsUseCase', (): void => {
  beforeEach((): void => {
    vi.resetAllMocks();
  });

  it('debe reutilizar el caso de uso de transacciones recientes', (): void => {
    const useCase: GetRecentTransactionsUseCase = createRecentTransactionsUseCase();

    vi.mocked(getRecentTransactionsUseCase).mockReturnValue(useCase);

    const result: UseCase<
      GetRecentTransactionsInput,
      Result<readonly Transaction[], OperationError>
    > = getMovementsUseCase();

    expect(result).toBe(useCase);
    expect(getRecentTransactionsUseCase).toHaveBeenCalledOnce();
  });

  it('debe delegar la consulta de movimientos al caso de uso existente', async (): Promise<void> => {
    const useCase: GetRecentTransactionsUseCase = createRecentTransactionsUseCase();
    const execute: Mock = vi.spyOn(useCase, 'execute').mockResolvedValue({
      ok: true,
      value: [],
    });

    vi.mocked(getRecentTransactionsUseCase).mockReturnValue(useCase);

    const result: Result<readonly Transaction[], OperationError> =
      await getMovementsUseCase().execute({
        userId: 'user-001',
        limit: 10,
      });

    expect(result).toEqual({
      ok: true,
      value: [],
    });
    expect(execute).toHaveBeenCalledWith({
      userId: 'user-001',
      limit: 10,
    });
  });
});

/**
 * Crea el caso de uso con puertos simulados para probar la delegación.
 *
 * @returns Caso de uso sin acceso a servicios externos.
 */
function createRecentTransactionsUseCase(): GetRecentTransactionsUseCase {
  return new GetRecentTransactionsUseCase(
    {
      findRecent: vi.fn(),
      findByIdAndWalletId: vi.fn(),
      findReceiptByIdAndWalletId: vi.fn(),
    },
    { findWalletId: vi.fn() }
  );
}
