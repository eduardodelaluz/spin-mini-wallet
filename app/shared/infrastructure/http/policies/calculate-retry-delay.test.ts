import { describe, expect, it } from 'vitest';

import { calculateRetryDelay } from './calculate-retry-delay';

describe('Cálculo de espera entre reintentos', (): void => {
  it('debe aplicar Full Jitter', (): void => {
    expect(calculateRetryDelay(1, 300, 2000, null, (): number => 0.5)).toBe(150);
  });

  it('debe incrementar la espera exponencialmente', (): void => {
    expect(calculateRetryDelay(3, 300, 2000, null, (): number => 0.5)).toBe(600);
  });

  it('debe limitar el backoff local', (): void => {
    expect(calculateRetryDelay(10, 300, 2000, null, (): number => 0.5)).toBe(1000);
  });

  it('debe respetar Retry-After', (): void => {
    expect(calculateRetryDelay(1, 300, 2000, 5000, (): number => 0.5)).toBe(5000);
  });

  it('debe permitir una espera aleatoria de cero', (): void => {
    expect(calculateRetryDelay(1, 300, 2000, null, (): number => 0)).toBe(0);
  });
});
