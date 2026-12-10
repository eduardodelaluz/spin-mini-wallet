import { describe, expect, it } from 'vitest';

import { parseMovementsLimit } from './parse-movements-limit';

describe('parseMovementsLimit', () => {
  it.each([
    [null, 10],
    ['1', 1],
    ['50', 50],
  ] as const)('interpreta %s como %s', (input, limit) => {
    expect(parseMovementsLimit(input)).toBe(limit);
  });

  it.each(['', '0', '-1', '1.5', '01', '51', ' 1', '100'])('rechaza %j', (input) => {
    expect(() => parseMovementsLimit(input)).toThrow(
      expect.objectContaining({ code: 'INVALID_INPUT' })
    );
  });
});
