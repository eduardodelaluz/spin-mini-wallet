import { describe, expect, it } from 'vitest';

import { formatDraftAmount } from './format-draft-amount';

describe('formatDraftAmount', (): void => {
  it.each([
    [0, '0.00'],
    [1, '0.01'],
    [10, '0.10'],
    [100, '1.00'],
    [105, '1.05'],
    [150000, '1500.00'],
    [Number.MAX_SAFE_INTEGER, '90071992547409.91'],
  ])('debe convertir %s centavos a %s', (amountInCents: number, expected: string): void => {
    expect(formatDraftAmount(amountInCents)).toBe(expected);
  });

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
    'debe rechazar el importe inválido %s',
    (amountInCents: number): void => {
      expect((): string => formatDraftAmount(amountInCents)).toThrow(RangeError);
    }
  );
});
