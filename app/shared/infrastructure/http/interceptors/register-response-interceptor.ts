import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';

import type { HttpConfig } from '@config/http/contracts/http-config.interface';
import type { AxiosRequestConfigWithMetadata } from '../contracts/axios-request-config.interface';
import { normalizeAxiosError } from '../errors/normalize-axios-error';
import { logHttpEvent } from '../utilities/log-http-event';
import type { RequestMetadata } from '@shared/infrastructure/http/contracts/request-metadata.interface';
import type { HttpError } from '@shared/infrastructure/http/errors/http-error';

/**
 * Registra el interceptor de respuestas HTTP.
 *
 * @remarks
 * Normaliza errores y registra metadatos.
 * No ejecuta reintentos ni modifica el cuerpo.
 *
 * @param instance - Instancia Axios.
 * @param config - Configuración HTTP.
 * @returns Identificador del interceptor.
 */
export function registerResponseInterceptor(instance: AxiosInstance, config: HttpConfig): number {
  return instance.interceptors.response.use(
    (response: AxiosResponse): AxiosResponse => {
      const { metadata } = response.config as AxiosRequestConfigWithMetadata<unknown>;

      if (metadata) {
        logHttpEvent(
          config.logEnabled,
          'response',
          metadata.correlationId,
          metadata.attempt,
          response.status,
          performance.now() - metadata.startedAt
        );
      }

      return response;
    },

    (error: unknown): Promise<never> => {
      const requestConfig: AxiosRequestConfigWithMetadata<unknown> | undefined = axios.isAxiosError(
        error
      )
        ? (error.config as AxiosRequestConfigWithMetadata<unknown> | undefined)
        : undefined;

      const metadata: RequestMetadata | undefined = requestConfig?.metadata;
      const normalized: HttpError = normalizeAxiosError(
        error,
        metadata?.correlationId ?? 'unavailable'
      );

      if (metadata) {
        logHttpEvent(
          config.logEnabled,
          'error',
          metadata.correlationId,
          metadata.attempt,
          normalized.status,
          performance.now() - metadata.startedAt
        );
      }

      return Promise.reject(normalized);
    }
  );
}
