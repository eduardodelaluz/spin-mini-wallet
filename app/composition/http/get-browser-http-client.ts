import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { getBrowserHttpConfig } from '@config/http/get-browser-http-config';
import { AxiosHttpClient } from '@shared/infrastructure/http/adapters/axios-http-client';
import { createAxiosInstance } from '@shared/infrastructure/http/factories/create-axios-instance';
import { DefaultRetryPolicy } from '@shared/infrastructure/http/policies/default-retry-policy';
import type { HttpConfig } from '@config/http/contracts/http-config.interface';

/**
 * Referencia al cliente HTTP del navegador.
 *
 * @remarks
 * - Tipo: `HttpClient | undefined`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: modificable.
 */
let client: HttpClient | undefined;

/**
 * Obtiene el cliente HTTP del navegador.
 *
 * @remarks
 * Debe utilizarse desde código ejecutado
 * en el navegador.
 *
 * @returns Cliente HTTP configurado.
 * @throws Error cuando se utiliza en el servidor.
 */
export function getBrowserHttpClient(): HttpClient {
  if (typeof window === 'undefined') {
    throw new Error('El cliente HTTP del navegador no puede utilizarse en el servidor.');
  }

  if (!client) {
    const config: HttpConfig = getBrowserHttpConfig();

    client = new AxiosHttpClient(
      createAxiosInstance(config, false),
      config,
      new DefaultRetryPolicy()
    );
  }

  return client;
}
