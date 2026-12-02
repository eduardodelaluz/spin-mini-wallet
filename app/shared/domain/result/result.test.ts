import { describe, expect, it } from 'vitest';

import { success } from './success';
import { failure } from './failure';

describe('Result Pattern', (): void => {
  it('debe representar un resultado exitoso', (): void => {
    expect(success(100)).toEqual({
      ok: true,
      value: 100,
    });
  });

  it('debe representar un resultado fallido', (): void => {
    expect(failure('Error')).toEqual({
      ok: false,
      error: 'Error',
    });
  });

  it('debe proteger la estructura del resultado', (): void => {
    expect(Object.isFrozen(success(100))).toBe(true);
    expect(Object.isFrozen(failure('Error'))).toBe(true);
  });
});
