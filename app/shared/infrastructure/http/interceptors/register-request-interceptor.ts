import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

import type { HttpConfig } from '@config/http/contracts/http-config.interface';
import type { AxiosRequestConfigWithMetadata } from '../contracts/axios-request-config.interface';
import { logHttpEvent } from '../utilities/log-http-event';

/**
 * Registra el interceptor de solicitudes HTTP.
 *
 * @remarks
 * Agrega encabezados de seguimiento y registra
 * exclusivamente metadatos permitidos.
 *
 * @param instance - Instancia Axios.
 * @param config - Configuración HTTP.
 * @returns Identificador del interceptor registrado.
 */
export function registerRequestInterceptor(instance: AxiosInstance, config: HttpConfig): number {
  return instance.interceptors.request.use(
    (request: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
      const { metadata } = request as AxiosRequestConfigWithMetadata<unknown>;

      request.headers.set('Accept', 'application/json');

      if (metadata) {
        request.headers.set('X-Correlation-ID', metadata.correlationId);

        if (metadata.idempotencyKey) {
          request.headers.set('Idempotency-Key', metadata.idempotencyKey);
        }

        logHttpEvent(
          config.logEnabled,
          'request',
          metadata.correlationId,
          metadata.attempt,
          null,
          0
        );
      }

      return request;
    }
  );
}
