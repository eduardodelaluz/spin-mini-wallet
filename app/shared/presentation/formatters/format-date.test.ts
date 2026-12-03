import { describe, expect, it } from 'vitest';

import { formatDate } from './format-date';

describe('formatDate', (): void => {
  it('debe representar una fecha localizada', (): void => {
    expect(formatDate('2026-01-10T18:00:00.000Z')).toBe('10 de enero de 2026');
  });

  it('debe considerar la zona horaria de México', (): void => {
    expect(formatDate('2026-01-11T02:00:00.000Z')).toBe('10 de enero de 2026');
  });

  it('debe permitir personalizar la zona horaria', (): void => {
    expect(formatDate('2026-01-11T02:00:00.000Z', 'es-MX', 'UTC')).toBe('11 de enero de 2026');
  });

  it('debe rechazar fechas inválidas', (): void => {
    expect(() => formatDate('fecha-invalida')).toThrow(RangeError);
  });
});
