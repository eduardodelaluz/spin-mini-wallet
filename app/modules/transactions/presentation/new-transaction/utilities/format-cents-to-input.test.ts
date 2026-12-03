import { describe, expect, it } from 'vitest';

import { formatCentsToInput } from './format-cents-to-input';
import { parseAmountToCents } from './parse-amount-to-cents';

describe('formatCentsToInput', (): void => {
  it.each([
    [0, '0.00'],
    [1, '0.01'],
    [10, '0.10'],
    [99, '0.99'],
    [100, '1.00'],
    [1050, '10.50'],
    [25075, '250.75'],
    [500000, '5000.00'],
    [Number.MAX_SAFE_INTEGER, '90071992547409.91'],
  ] as const)('debe convertir %i centavos en %s', (cents: number, expected): void => {
    expect(formatCentsToInput(cents)).toBe(expected);
  });

  it.each([
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
  ])('debe rechazar una cantidad inválida: %s', (cents: number): void => {
    expect(() => formatCentsToInput(cents)).toThrow(RangeError);
  });

  it.each([0, 1, 10, 1050, 25075, 500000, Number.MAX_SAFE_INTEGER])(
    'debe conservar el importe original de %i centavos',
    (cents: number): void => {
      const formatted = formatCentsToInput(cents);

      expect(parseAmountToCents(formatted)).toBe(cents);
    }
  );
});
