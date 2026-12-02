import axios from 'axios';
import type { AxiosInstance } from 'axios';

import type { HttpConfig } from '@config/http/contracts/http-config.interface';
import { registerRequestInterceptor } from '../interceptors/register-request-interceptor';
import { registerResponseInterceptor } from '../interceptors/register-response-interceptor';

/**
 * Construye una instancia Axios configurada
 * para el contexto de ejecución correspondiente.
 *
 * @param config - Configuración HTTP validada.
 * @param server - Indica si se ejecuta en el servidor.
 * @returns Instancia Axios configurada.
 */
export function createAxiosInstance(config: HttpConfig, server: boolean): AxiosInstance {
  const instance: AxiosInstance = axios.create({
    baseURL: config.baseUrl,
    timeout: config.timeoutMs,
    allowAbsoluteUrls: false,
    withCredentials: false,
    responseType: 'json',
    transitional: {
      clarifyTimeoutError: true,
      silentJSONParsing: false,
    },
    headers: {
      Accept: 'application/json',
    },
    ...(server
      ? {
          adapter: 'http',
          maxRedirects: 0,
          proxy: false,
          maxContentLength: 1024 * 1024,
          maxBodyLength: 1024 * 1024,
        }
      : {}),
  });

  registerRequestInterceptor(instance, config);
  registerResponseInterceptor(instance, config);

  return instance;
}
