import 'server-only';

import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { getServerHttpConfig } from '@config/http/get-server-http-config';
import { AxiosHttpClient } from '@shared/infrastructure/http/adapters/axios-http-client';
import { createAxiosInstance } from '@shared/infrastructure/http/factories/create-axios-instance';
import { DefaultRetryPolicy } from '@shared/infrastructure/http/policies/default-retry-policy';
import type { HttpConfig } from '@config/http/contracts/http-config.interface';

/**
 * Referencia al cliente HTTP del servidor.
 *
 * @remarks
 * - Tipo: `HttpClient | undefined`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: modificable.
 *
 * Se inicializa de manera diferida.
 */
let client: HttpClient | undefined;

/**
 * Obtiene el cliente HTTP del servidor.
 *
 * @remarks
 * Reutiliza la instancia dentro del proceso.
 *
 * No almacena información específica de usuarios
 * ni modifica encabezados globales por solicitud.
 *
 * @returns Cliente HTTP configurado.
 */
export function getServerHttpClient(): HttpClient {
  if (!client) {
    const config: HttpConfig = getServerHttpConfig();

    client = new AxiosHttpClient(
      createAxiosInstance(config, true),
      config,
      new DefaultRetryPolicy()
    );
  }

  return client;
}
