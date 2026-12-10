import { afterEach, describe, expect, it, vi } from 'vitest';

import { abortableDelay } from './abortable-delay';

afterEach(() => vi.useRealTimers());

describe('abortableDelay', () => {
  it('termina al vencer el plazo y retira el listener', async () => {
    vi.useFakeTimers();
    const { signal } = new AbortController();
    const remove = vi.spyOn(signal, 'removeEventListener');
    const pending = abortableDelay(100, signal);
    await vi.advanceTimersByTimeAsync(100);
    await expect(pending).resolves.toBeUndefined();
    expect(remove).toHaveBeenCalledWith('abort', expect.any(Function));
  });

  it('rechaza una señal ya cancelada sin programar un temporizador', async () => {
    vi.useFakeTimers();
    await expect(abortableDelay(100, AbortSignal.abort())).rejects.toThrow('Espera cancelada');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('interrumpe la espera al cancelar la señal y limpia el temporizador', async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const failure = expect(abortableDelay(100, controller.signal)).rejects.toThrow(
      'Espera cancelada'
    );
    controller.abort();
    await failure;
    expect(vi.getTimerCount()).toBe(0);
  });
});
