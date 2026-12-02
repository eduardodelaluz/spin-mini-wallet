import AxiosMockAdapter from 'axios-mock-adapter';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { AxiosInstance } from 'axios';

import type { HttpConfig } from '@config/http/contracts/http-config.interface';
import { createAxiosInstance } from '../factories/create-axios-instance';
import { DefaultRetryPolicy } from '../policies/default-retry-policy';
import { AxiosHttpClient } from './axios-http-client';
import type { HttpResponse } from '@shared/application/ports/http/http-response.interface';

/**
 * Configuración HTTP para pruebas unitarias.
 *
 * @remarks
 * - Tipo: `HttpConfig`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura.
 */
const TEST_CONFIG: HttpConfig = {
  baseUrl: 'http://127.0.0.1:4000',
  timeoutMs: 1000,
  maxRetries: 2,
  retryBaseDelayMs: 0,
  retryMaxDelayMs: 0,
  requestBudgetMs: 5000,
  logEnabled: false,
};

describe('Adaptador AxiosHttpClient', (): void => {
  let mock: AxiosMockAdapter;
  let client: AxiosHttpClient;

  beforeEach((): void => {
    const instance: AxiosInstance = createAxiosInstance(TEST_CONFIG, true);

    mock = new AxiosMockAdapter(instance);

    client = new AxiosHttpClient(instance, TEST_CONFIG, new DefaultRetryPolicy());
  });

  afterEach((): void => {
    mock.restore();
  });

  it('debe normalizar una respuesta exitosa', async (): Promise<void> => {
    mock.onGet('/users').reply(200, [
      {
        id: 'user-001',
        name: 'Usuario Demo',
      },
    ]);

    const result: HttpResponse<unknown> = await client.get<unknown>('/users');

    expect(result.status).toBe(200);
    expect(result.attempts).toBe(1);
    expect(result.data).toEqual([
      {
        id: 'user-001',
        name: 'Usuario Demo',
      },
    ]);
  });

  it('debe agregar el Correlation ID', async (): Promise<void> => {
    mock.onGet('/users').reply(200, []);

    await client.get('/users', {
      correlationId: 'request-001',
    });

    expect(mock.history.get[0]?.headers?.['X-Correlation-ID']).toBe('request-001');
  });

  it('debe recuperar un error 503', async (): Promise<void> => {
    mock.onGet('/users').replyOnce(503);
    mock.onGet('/users').reply(200, []);

    const response: HttpResponse<unknown> = await client.get('/users');

    expect(response.attempts).toBe(2);
    expect(mock.history.get).toHaveLength(2);
  });

  it('debe conservar el Correlation ID al reintentar', async (): Promise<void> => {
    mock.onGet('/users').replyOnce(503);
    mock.onGet('/users').reply(200, []);

    await client.get('/users', {
      correlationId: 'request-001',
    });

    for (const request of mock.history.get) {
      expect(request.headers?.['X-Correlation-ID']).toBe('request-001');
    }
  });

  it('debe limitar los intentos', async (): Promise<void> => {
    mock.onGet('/users').reply(503);

    await expect(client.get('/users')).rejects.toMatchObject({
      code: 'HTTP_SERVER_ERROR',
      status: 503,
    });
    expect(mock.history.get).toHaveLength(3);
  });

  it('no debe reintentar un error 401', async (): Promise<void> => {
    mock.onGet('/users').reply(401);

    await expect(client.get('/users')).rejects.toMatchObject({
      code: 'HTTP_UNAUTHORIZED',
    });
    expect(mock.history.get).toHaveLength(1);
  });

  it('no debe reintentar una transferencia POST', async (): Promise<void> => {
    mock.onPost('/transactions').reply(503);

    await expect(
      client.post('/transactions', { amountInCents: 10000 }, { idempotencyKey: 'transfer-001' })
    ).rejects.toMatchObject({
      code: 'HTTP_SERVER_ERROR',
    });
    expect(mock.history.post).toHaveLength(1);
    expect(mock.history.post[0]?.headers?.['Idempotency-Key']).toBe('transfer-001');
  });

  it('debe permitir deshabilitar reintentos', async (): Promise<void> => {
    mock.onGet('/users').reply(503);

    await expect(
      client.get('/users', {
        skipRetry: true,
      })
    ).rejects.toMatchObject({
      code: 'HTTP_SERVER_ERROR',
    });
    expect(mock.history.get).toHaveLength(1);
  });

  it('debe recuperar un error de red', async (): Promise<void> => {
    mock.onGet('/users').networkErrorOnce();
    mock.onGet('/users').reply(200, []);

    const response: HttpResponse<unknown> = await client.get('/users');

    expect(response.attempts).toBe(2);
  });

  it('debe rechazar una URL absoluta', async (): Promise<void> => {
    await expect(client.get('https://external.example/users')).rejects.toMatchObject({
      code: 'HTTP_INVALID_REQUEST',
    });
    expect(mock.history.get).toHaveLength(0);
  });

  it('debe rechazar un timeout inválido', async (): Promise<void> => {
    await expect(
      client.get('/users', {
        timeoutMs: -1,
      })
    ).rejects.toMatchObject({
      code: 'HTTP_INVALID_REQUEST',
    });
  });

  it('debe cancelar antes de iniciar la solicitud', async (): Promise<void> => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      client.get('/users', {
        signal: controller.signal,
      })
    ).rejects.toMatchObject({
      code: 'HTTP_CANCELLED',
    });
    expect(mock.history.get).toHaveLength(0);
  });

  it('no debe reintentar antes de Retry-After', async (): Promise<void> => {
    mock.onGet('/users').reply(
      429,
      {},
      {
        'retry-after': '60',
      }
    );

    await expect(client.get('/users')).rejects.toMatchObject({
      code: 'HTTP_RATE_LIMIT',
      retryAfterMs: 60000,
    });
    expect(mock.history.get).toHaveLength(1);
  });

  it('debe ejecutar PUT', async (): Promise<void> => {
    mock.onPut('/contacts/contact-001').reply(200, { id: 'contact-001' });

    const response: HttpResponse<unknown> = await client.put('/contacts/contact-001', {
      name: 'Contacto Demo',
    });

    expect(response.status).toBe(200);
  });

  it('debe ejecutar PATCH', async (): Promise<void> => {
    mock.onPatch('/contacts/contact-001').reply(200, { favorite: false });

    const response: HttpResponse<unknown> = await client.patch('/contacts/contact-001', {
      favorite: false,
    });

    expect(response.status).toBe(200);
  });

  it('debe ejecutar DELETE', async (): Promise<void> => {
    mock.onDelete('/contacts/contact-001').reply(204);

    const response: HttpResponse<void> = await client.delete<void>('/contacts/contact-001');

    expect(response.status).toBe(204);
  });

  it('debe ejecutar HEAD sin devolver contenido', async (): Promise<void> => {
    mock.onHead('/users').reply(200);

    const response: HttpResponse<void> = await client.head('/users');

    expect(response.status).toBe(200);
    expect(response.data).toBeUndefined();
  });
});
