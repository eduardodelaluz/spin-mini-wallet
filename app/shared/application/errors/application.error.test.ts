import { describe, expect, it } from 'vitest';

import { ApplicationError } from './application.error';

describe('ApplicationError', (): void => {
  it('debe identificar un error de red recuperable', (): void => {
    const error: ApplicationError = new ApplicationError(
      'NETWORK_ERROR',
      'No fue posible establecer la conexión.',
      true
    );

    expect(error.code).toBe('NETWORK_ERROR');
    expect(error.retryable).toBe(true);
    expect(error.name).toBe('ApplicationError');
  });

  it('debe impedir reintentos por defecto', (): void => {
    const error: ApplicationError = new ApplicationError(
      'UNKNOWN_ERROR',
      'Ocurrió un error inesperado.'
    );

    expect(error.retryable).toBe(false);
  });
});
