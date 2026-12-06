import { describe, expect, it } from 'vitest';

import { INITIAL_TRANSACTION_DRAFT_STATE } from './initial-transaction-draft-state.constant';

describe('INITIAL_TRANSACTION_DRAFT_STATE', (): void => {
  it('debe representar un estado vacío', (): void => {
    expect(INITIAL_TRANSACTION_DRAFT_STATE.status).toBe('empty');
  });

  it('debe inicializarse sin un borrador', (): void => {
    expect(INITIAL_TRANSACTION_DRAFT_STATE.draft).toBeNull();
  });

  it('debe contener únicamente las propiedades del estado inicial', (): void => {
    expect(INITIAL_TRANSACTION_DRAFT_STATE).toStrictEqual({
      status: 'empty',
      draft: null,
    });
  });

  it('debe ser un objeto inmutable durante la ejecución', (): void => {
    expect(Object.isFrozen(INITIAL_TRANSACTION_DRAFT_STATE)).toBe(true);
  });

  it('debe impedir modificaciones de sus propiedades', (): void => {
    const modified = Reflect.set(INITIAL_TRANSACTION_DRAFT_STATE, 'status', 'draft');

    expect(modified).toBe(false);
    expect(INITIAL_TRANSACTION_DRAFT_STATE.status).toBe('empty');
  });
});
