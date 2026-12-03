import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { TransactionReceipt } from '@modules/transactions/application/confirm-transaction/contracts/transaction-receipt.interface';
import { ApplicationError } from '@shared/application/errors/application.error';
import { getTransactionReceiptUseCase } from './get-transaction-receipt-use-case';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { Result } from '@shared/domain/result/result.type';

vi.mock('server-only', () => ({}));

const mocks = vi.hoisted(() => ({
  findWalletId: vi.fn(),
  findReceiptByIdAndWalletId: vi.fn(),
}));

vi.mock('@composition/http/get-server-http-client', () => ({
  getServerHttpClient: vi.fn(),
}));
vi.mock('@modules/wallet/infrastructure/repositories/http-wallet.repository', () => ({
  HttpWalletRepository: class {},
}));
vi.mock('@modules/transactions/infrastructure/adapters/wallet-ownership.adapter', () => ({
  WalletOwnershipAdapter: class {
    /**
     *
     */
    public findWalletId = mocks.findWalletId;
  },
}));

vi.mock('@modules/transactions/infrastructure/repositories/http-transaction.repository', () => ({
  HttpTransactionRepository: class {
    /**
     *
     */
    public findReceiptByIdAndWalletId = mocks.findReceiptByIdAndWalletId;
  },
}));

describe('getTransactionReceiptUseCase', (): void => {
  /**
   * Comprobante utilizado en los escenarios de prueba.
   *
   * @remarks
   * - Tipo: `TransactionReceipt`.
   * - Acceso: privado al bloque de pruebas.
   * - Mutabilidad: constante.
   */
  const receipt: TransactionReceipt = Object.freeze({
    transactionId: 'transaction-001',
    recipientName: 'Ana Martínez',
    amountInCents: 25000,
    currency: 'MXN',
    confirmedAt: '2026-01-10T12:00:01.000Z',
    status: 'confirmed',
  });

  beforeEach((): void => {
    vi.resetAllMocks();
  });

  it('debe recuperar un comprobante autorizado', async (): Promise<void> => {
    mocks.findWalletId.mockResolvedValue('wallet-001');
    mocks.findReceiptByIdAndWalletId.mockResolvedValue(receipt);

    const result: Result<TransactionReceipt, OperationError> =
      await getTransactionReceiptUseCase().execute({
        userId: 'user-001',
        transactionId: 'transaction-001',
      });

    expect(result).toEqual({
      ok: true,
      value: receipt,
    });
    expect(mocks.findWalletId).toHaveBeenCalledWith('user-001');
    expect(mocks.findReceiptByIdAndWalletId).toHaveBeenCalledWith('transaction-001', 'wallet-001');
  });

  it('debe retornar NOT_FOUND si el usuario no tiene una cartera', async (): Promise<void> => {
    mocks.findWalletId.mockResolvedValue(null);

    const result: Result<TransactionReceipt, OperationError> =
      await getTransactionReceiptUseCase().execute({
        userId: 'user-unknown',
        transactionId: 'transaction-001',
      });

    expect(result).toMatchObject({
      ok: false,
      error: {
        code: 'NOT_FOUND',
      },
    });
    expect(mocks.findReceiptByIdAndWalletId).not.toHaveBeenCalled();
  });

  it('debe retornar NOT_FOUND cuando el comprobante no está disponible', async (): Promise<void> => {
    mocks.findWalletId.mockResolvedValue('wallet-001');
    mocks.findReceiptByIdAndWalletId.mockResolvedValue(null);

    const result: Result<TransactionReceipt, OperationError> =
      await getTransactionReceiptUseCase().execute({
        userId: 'user-001',
        transactionId: 'transaction-unknown',
      });

    expect(result).toMatchObject({
      ok: false,
      error: {
        code: 'NOT_FOUND',
      },
    });
  });

  it('debe normalizar los errores del repositorio', async (): Promise<void> => {
    mocks.findWalletId.mockResolvedValue('wallet-001');
    mocks.findReceiptByIdAndWalletId.mockRejectedValue(
      new ApplicationError('NETWORK_ERROR', 'Error de comunicación.', true)
    );

    const result: Result<TransactionReceipt, OperationError> =
      await getTransactionReceiptUseCase().execute({
        userId: 'user-001',
        transactionId: 'transaction-001',
      });

    expect(result).toMatchObject({
      ok: false,
      error: {
        code: 'NETWORK_ERROR',
        retryable: true,
      },
    });
  });
});
