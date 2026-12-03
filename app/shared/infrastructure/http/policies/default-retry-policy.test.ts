import { describe, expect, it } from 'vitest';

import type { HttpMethod } from '@shared/application/ports/http/http-method.type';
import { HttpError } from '../errors/http-error';
import { DefaultRetryPolicy } from './default-retry-policy';

describe('Política de reintentos HTTP', (): void => {
  const policy = new DefaultRetryPolicy();

  const serverError = new HttpError(
    'HTTP_SERVER_ERROR',
    'Servicio no disponible.',
    'test-001',
    503
  );

  it('debe permitir reintentar GET', (): void => {
    expect(policy.shouldRetry('GET', serverError, 1, 2)).toBe(true);
  });

  it('debe permitir reintentar HEAD', (): void => {
    expect(policy.shouldRetry('HEAD', serverError, 1, 2)).toBe(true);
  });

  it.each<HttpMethod>(['POST', 'PUT', 'PATCH', 'DELETE'])(
    'no debe reintentar %s',
    (method: HttpMethod): void => {
      expect(policy.shouldRetry(method, serverError, 1, 2)).toBe(false);
    }
  );

  it('debe respetar el límite de intentos', (): void => {
    expect(policy.shouldRetry('GET', serverError, 3, 2)).toBe(false);
  });

  it.each([400, 401, 403, 404, 409, 422, 501])(
    'no debe reintentar el estado %s',
    (status: number): void => {
      const error = new HttpError('HTTP_UNKNOWN_ERROR', 'Error HTTP.', 'test-001', status);

      expect(policy.shouldRetry('GET', error, 1, 2)).toBe(false);
    }
  );

  it('debe permitir recuperar errores de red', (): void => {
    const error = new HttpError('HTTP_NETWORK_ERROR', 'Error de red.', 'test-001');

    expect(policy.shouldRetry('GET', error, 1, 2)).toBe(true);
  });

  it('debe permitir recuperar un timeout', (): void => {
    const error = new HttpError('HTTP_TIMEOUT', 'Timeout.', 'test-001');

    expect(policy.shouldRetry('GET', error, 1, 2)).toBe(true);
  });

  it('no debe reintentar una cancelación', (): void => {
    const error = new HttpError('HTTP_CANCELLED', 'Cancelación.', 'test-001');

    expect(policy.shouldRetry('GET', error, 1, 2)).toBe(false);
  });
});

describe('Protección de operaciones de escritura', (): void => {
  const policy = new DefaultRetryPolicy();
  const methods: ReadonlyArray<HttpMethod> = ['POST', 'PUT', 'PATCH', 'DELETE'];

  it.each(methods)(
    'no debe reintentar automáticamente una petición %s',
    (method: HttpMethod): void => {
      const error = new HttpError(
        'HTTP_SERVER_ERROR',
        'Servicio no disponible.',
        'correlation-test',
        503
      );
      const result = policy.shouldRetry(method, error, 1, 2);

      expect(result).toBe(false);
    }
  );

  it('debe detener los reintentos al alcanzar el límite', (): void => {
    const error = new HttpError('HTTP_NETWORK_ERROR', 'Error de comunicación.', 'correlation-test');

    expect(policy.shouldRetry('GET', error, 3, 2)).toBe(false);
  });

  it('no debe reintentar una petición cancelada', (): void => {
    const error = new HttpError('HTTP_CANCELLED', 'Petición cancelada.', 'correlation-test');

    expect(policy.shouldRetry('GET', error, 1, 2)).toBe(false);
  });
});
