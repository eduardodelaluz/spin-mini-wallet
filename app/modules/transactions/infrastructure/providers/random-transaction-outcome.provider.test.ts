import { afterEach, describe, expect, it, vi } from 'vitest';

import { RandomTransactionOutcomeProvider } from './random-transaction-outcome.provider';
import type { TransactionOutcome } from '@modules/transactions/application/confirm-transaction/types/transaction-outcome.type';

describe('Proveedor de escenarios aleatorios', (): void => {
  afterEach((): void => {
    vi.useRealTimers();
  });

  it.each([
    [0, 'success'],
    [0.599, 'success'],
    [0.6, 'network-error'],
    [0.699, 'network-error'],
    [0.7, 'insufficient-funds'],
    [0.799, 'insufficient-funds'],
    [0.9, 'unknown-error'],
    [0.999, 'unknown-error'],
    [-1, 'unknown-error'],
    [1, 'unknown-error'],
    [Number.NaN, 'unknown-error'],
  ] as const)(
    'debe resolver %s como %s',
    async (value: number, expected: TransactionOutcome): Promise<void> => {
      const provider = new RandomTransactionOutcomeProvider((): number => value);

      expect(await provider.resolve()).toBe(expected);
    }
  );

  it('debe simular un timeout sin esperar tiempo real', async (): Promise<void> => {
    vi.useFakeTimers();

    const provider = new RandomTransactionOutcomeProvider((): number => 0.85);
    const result: Promise<TransactionOutcome> = provider.resolve();

    await vi.advanceTimersByTimeAsync(2000);

    await expect(result).resolves.toBe('timeout');
  });
});
