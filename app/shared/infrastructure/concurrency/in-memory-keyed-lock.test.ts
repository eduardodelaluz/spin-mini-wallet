import { describe, expect, it } from 'vitest';

import { InMemoryKeyedLock } from './in-memory-keyed-lock';

describe('Exclusión mutua por recurso', (): void => {
  it('debe serializar operaciones de una cartera', async (): Promise<void> => {
    const lock = new InMemoryKeyedLock();
    const executionOrder: string[] = [];

    await Promise.all([
      lock.runExclusive('wallet-001', async (): Promise<void> => {
        executionOrder.push('A:start');

        await Promise.resolve();

        executionOrder.push('A:end');
      }),

      lock.runExclusive('wallet-001', async (): Promise<void> => {
        executionOrder.push('B:start');

        await Promise.resolve();

        executionOrder.push('B:end');
      }),
    ]);

    expect(executionOrder).toEqual(['A:start', 'A:end', 'B:start', 'B:end']);
  });

  it('debe liberar el bloqueo ante excepciones', async (): Promise<void> => {
    const lock = new InMemoryKeyedLock();

    await expect(
      lock.runExclusive('wallet-001', async (): Promise<never> => {
        throw new Error('Error simulado');
      })
    ).rejects.toThrow('Error simulado');
    await expect(
      lock.runExclusive('wallet-001', async (): Promise<string> => 'success')
    ).resolves.toBe('success');
  });

  it('debe permitir operaciones de carteras diferentes', async (): Promise<void> => {
    const lock = new InMemoryKeyedLock();
    let release!: () => void;
    const pending = new Promise<void>((resolve): void => {
      release = resolve;
    });
    const first: Promise<void> = lock.runExclusive('wallet-001', (): Promise<void> => pending);

    try {
      await expect(
        lock.runExclusive('wallet-002', async (): Promise<string> => 'completed')
      ).resolves.toBe('completed');
    } finally {
      release();

      await first;
    }
  });
});
