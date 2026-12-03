import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApplicationError } from '@shared/application/errors/application.error';
import { success } from '@shared/domain/result/success';
import type { TransferExecutionPort } from '../ports/transfer-execution.port';
import type { ConfirmTransactionInput } from './contracts/confirm-transaction-input.interface';
import type { TransactionReceipt } from './contracts/transaction-receipt.interface';
import { ConfirmTransactionUseCase } from './confirm-transaction.use-case';
import type { Result } from '@shared/domain/result/result.type';
import type { OperationError } from '@shared/application/types/operation-error.type';

describe('Confirmación de transferencias', (): void => {
  const execution = {
    execute: vi.fn<TransferExecutionPort['execute']>(),
  } satisfies TransferExecutionPort;
  const useCase = new ConfirmTransactionUseCase(execution);
  const input: ConfirmTransactionInput = {
    userId: 'user-001',
    recipientId: 'contact-001',
    amountInCents: 75000,
    idempotencyKey: '550e8400-e29b-41d4-a716-446655440000',
  };
  const receipt: TransactionReceipt = {
    transactionId: 'transaction-test-001',
    recipientName: 'Ana Martínez',
    amountInCents: 75000,
    currency: 'MXN',
    confirmedAt: '2026-01-15T12:00:00.000Z',
    status: 'confirmed',
  };

  beforeEach((): void => {
    vi.resetAllMocks();

    execution.execute.mockResolvedValue(success(receipt));
  });

  it('debe ejecutar una transferencia válida', async (): Promise<void> => {
    expect(await useCase.execute(input)).toEqual(success(receipt));
    expect(execution.execute).toHaveBeenCalledExactlyOnceWith(input);
  });

  it.each([0, -100, 10.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
    'debe rechazar el monto %s',
    async (amount: number): Promise<void> => {
      const result: Result<TransactionReceipt, OperationError> = await useCase.execute({
        ...input,
        amountInCents: amount,
      });

      expect(result).toMatchObject({
        ok: false,
        error: {
          code: 'INVALID_AMOUNT',
        },
      });
      expect(execution.execute).not.toHaveBeenCalled();
    }
  );

  it('debe rechazar una sesión inválida', async (): Promise<void> => {
    expect(
      await useCase.execute({
        ...input,
        userId: '',
      })
    ).toMatchObject({
      ok: false,
      error: {
        code: 'UNAUTHORIZED',
      },
    });
  });

  it('debe requerir un destinatario', async (): Promise<void> => {
    expect(
      await useCase.execute({
        ...input,
        recipientId: '',
      })
    ).toMatchObject({
      ok: false,
      error: {
        code: 'RECIPIENT_REQUIRED',
      },
    });
    expect(execution.execute).not.toHaveBeenCalled();
  });

  it('debe rechazar identificadores inválidos', async (): Promise<void> => {
    expect(
      await useCase.execute({
        ...input,
        recipientId: '../contact',
      })
    ).toMatchObject({
      ok: false,
      error: {
        code: 'INVALID_INPUT',
      },
    });
  });

  it('debe validar la clave de idempotencia', async (): Promise<void> => {
    expect(
      await useCase.execute({
        ...input,
        idempotencyKey: 'invalid-key',
      })
    ).toMatchObject({
      ok: false,
      error: {
        code: 'INVALID_INPUT',
      },
    });
  });

  it('debe normalizar excepciones del ejecutor', async (): Promise<void> => {
    execution.execute.mockRejectedValue(
      new ApplicationError('NETWORK_ERROR', 'Error simulado.', true)
    );

    expect(await useCase.execute(input)).toMatchObject({
      ok: false,
      error: {
        code: 'NETWORK_ERROR',
        retryable: true,
      },
    });
  });
});
