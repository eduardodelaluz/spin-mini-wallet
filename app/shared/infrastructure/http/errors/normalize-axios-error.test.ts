import { AxiosError } from 'axios';
import { describe, expect, it } from 'vitest';

import { HttpError } from './http-error';
import { normalizeAxiosError } from './normalize-axios-error';

describe('Normalización de errores Axios', (): void => {
  it('debe normalizar un error de red', (): void => {
    const error = new AxiosError('Network Error', 'ERR_NETWORK');

    expect(normalizeAxiosError(error, 'test-001')).toMatchObject({
      code: 'HTTP_NETWORK_ERROR',
      status: null,
      correlationId: 'test-001',
    });
  });

  it.each(['ECONNABORTED', 'ETIMEDOUT'])('debe normalizar el timeout %s', (code: string): void => {
    const error = new AxiosError('Timeout', code);

    expect(normalizeAxiosError(error, 'test-001').code).toBe('HTTP_TIMEOUT');
  });

  it('debe normalizar una cancelación', (): void => {
    const error = new AxiosError('Cancelled', 'ERR_CANCELED');

    expect(normalizeAxiosError(error, 'test-001').code).toBe('HTTP_CANCELLED');
  });

  it('debe proteger mensajes internos', (): void => {
    const error = new Error('Información privada del servicio.');

    const result: HttpError = normalizeAxiosError(error, 'test-001');

    expect(result.code).toBe('HTTP_UNKNOWN_ERROR');
    expect(result.message).not.toContain('Información privada');
  });

  it('debe conservar errores normalizados', (): void => {
    const error = new HttpError('HTTP_NOT_FOUND', 'Recurso inexistente.', 'test-001', 404);

    expect(normalizeAxiosError(error, 'test-001')).toBe(error);
  });
});
