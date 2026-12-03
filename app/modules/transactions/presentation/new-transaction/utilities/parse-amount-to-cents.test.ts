import { describe, expect, it } from 'vitest';

import { parseAmountToCents } from './parse-amount-to-cents';

describe('parseAmountToCents', (): void => {
  it.each([
    ['0', 0],
    ['0.00', 0],
    ['0.01', 1],
    ['0.10', 10],
    ['1', 100],
    ['1.5', 150],
    ['10.50', 1050],
    ['250.75', 25075],
    ['5000.00', 500000],
    ['0001.05', 105],
    [' 25.50 ', 2550],
  ] as const)('debe convertir %s en %i centavos', (value, expected): void => {
    expect(parseAmountToCents(value)).toBe(expected);
  });

  it.each([
    '',
    ' ',
    '-1',
    '+1',
    '1.999',
    '1.001',
    '1e3',
    '1,000',
    '$100',
    'NaN',
    'Infinity',
    '.50',
    '10.',
    '10,50',
    'abc',
    '10 50',
  ])('debe rechazar la captura inválida %s', (value: string): void => {
    expect(parseAmountToCents(value)).toBeNull();
  });

  it('debe aceptar el máximo entero seguro', (): void => {
    expect(parseAmountToCents('90071992547409.91')).toBe(Number.MAX_SAFE_INTEGER);
  });

  it('debe rechazar cantidades superiores al máximo entero seguro', (): void => {
    expect(parseAmountToCents('90071992547409.92')).toBeNull();
  });

  it('no debe introducir errores de precisión decimal', (): void => {
    const firstAmount: number | null = parseAmountToCents('0.10');
    const secondAmount: number | null = parseAmountToCents('0.20');

    expect(firstAmount).toBe(10);
    expect(secondAmount).toBe(20);

    expect((firstAmount ?? 0) + (secondAmount ?? 0)).toBe(30);
  });
});
