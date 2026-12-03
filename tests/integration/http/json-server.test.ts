import { describe, expect, it } from 'vitest';

import type { HttpConfig } from '@config/http/contracts/http-config.interface';
import { AxiosHttpClient } from '@shared/infrastructure/http/adapters/axios-http-client';
import { createAxiosInstance } from '@shared/infrastructure/http/factories/create-axios-instance';
import { DefaultRetryPolicy } from '@shared/infrastructure/http/policies/default-retry-policy';
import { HttpResponse } from '@shared/application/ports/http/http-response.interface';

/**
 * Configuración del servidor de integración.
 *
 * @remarks
 * - Tipo: `HttpConfig`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura.
 */
const config: HttpConfig = {
  baseUrl: process.env.MOCK_API_BASE_URL ?? 'http://127.0.0.1:4100',
  timeoutMs: 3000,
  maxRetries: 0,
  retryBaseDelayMs: 0,
  retryMaxDelayMs: 0,
  requestBudgetMs: 5000,
  logEnabled: false,
};

describe.skipIf(process.env.RUN_MOCK_INTEGRATION !== 'true')(
  'Integración HTTP con JSON Server',
  (): void => {
    const client = new AxiosHttpClient(
      createAxiosInstance(config, true),
      config,
      new DefaultRetryPolicy()
    );

    it('debe consultar los usuarios simulados', async (): Promise<void> => {
      const response: HttpResponse<unknown> = await client.get<unknown>('/users');

      expect(response.status).toBe(200);
      expect(response.data).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: 'user-001',
          }),
        ])
      );
    });

    it('debe serializar filtros de consulta', async (): Promise<void> => {
      const response: HttpResponse<unknown> = await client.get<unknown>('/wallets', {
        params: {
          userId: 'user-001',
        },
      });

      expect(response.data).toEqual([
        expect.objectContaining({
          id: 'wallet-001',
          userId: 'user-001',
        }),
      ]);
    });

    it('debe normalizar un recurso inexistente', async (): Promise<void> => {
      await expect(client.get('/wallets/non-existent')).rejects.toMatchObject({
        code: 'HTTP_NOT_FOUND',
        status: 404,
      });
    });
  }
);
