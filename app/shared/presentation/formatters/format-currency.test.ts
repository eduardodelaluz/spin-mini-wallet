import { describe, expect, it } from 'vitest';

import { formatCurrency } from './format-currency';

describe('formatCurrency', (): void => {
  it('debe convertir centavos a pesos', (): void => {
    expect(formatCurrency(500000)).toBe('$5,000.00');
  });

  it('debe conservar los centavos', (): void => {
    expect(formatCurrency(1050)).toBe('$10.50');
  });

  it('debe representar cantidades iguales a cero', (): void => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('debe representar movimientos negativos', (): void => {
    expect(formatCurrency(-25000)).toBe('-$250.00');
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, 1.5, Number.MAX_SAFE_INTEGER + 1])(
    'debe rechazar cantidades inválidas: %s',
    (amount: number): void => {
      expect((): string => formatCurrency(amount)).toThrow(RangeError);
    }
  );
});
