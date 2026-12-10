import type { AxiosInstance, AxiosResponse } from 'axios';

import type { HttpConfig } from '@config/http/contracts/http-config.interface';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import type { HttpMethod } from '@shared/application/ports/http/http-method.type';
import type { HttpRequestOptions } from '@shared/application/ports/http/http-request-options.interface';
import type { HttpResponse } from '@shared/application/ports/http/http-response.interface';
import type { AxiosRequestConfigWithMetadata } from '../contracts/axios-request-config.interface';
import type { RetryPolicy } from '../contracts/retry-policy.interface';
import { HttpError } from '../errors/http-error';
import { normalizeAxiosError } from '../errors/normalize-axios-error';
import { calculateRetryDelay } from '../policies/calculate-retry-delay';
import { abortableDelay } from '../utilities/abortable-delay';
import { createCorrelationId } from '../utilities/create-correlation-id';
import { createRequestBudget } from '../utilities/create-request-budget';
import { serializeQueryParams } from '../utilities/serialize-query-params';
import { validateRequestPath } from '../utilities/validate-request-path';

/**
 * Implementa el puerto HTTP mediante Axios.
 *
 * @remarks
 * Centraliza la ejecución, cancelación,
 * normalización de errores y recuperación
 * de solicitudes HTTP.
 */
export class AxiosHttpClient implements HttpClient {
  /**
   * Instancia de transporte HTTP.
   *
   * @remarks
   * - Tipo: `AxiosInstance`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly instance: AxiosInstance;

  /**
   * Configuración del cliente HTTP.
   *
   * @remarks
   * - Tipo: `HttpConfig`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly config: HttpConfig;

  /**
   * Estrategia de recuperación HTTP.
   *
   * @remarks
   * - Tipo: `RetryPolicy`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly retryPolicy: RetryPolicy;

  /**
   * Construye el adaptador HTTP.
   *
   * @param instance - Instancia Axios configurada.
   * @param config - Configuración HTTP.
   * @param retryPolicy - Política de recuperación.
   */
  public constructor(instance: AxiosInstance, config: HttpConfig, retryPolicy: RetryPolicy) {
    this.instance = instance;
    this.config = config;
    this.retryPolicy = retryPolicy;
  }

  /**
   * Consulta un recurso HTTP.
   *
   * @typeParam TResponse - Contenido esperado.
   * @param path - Ruta relativa.
   * @param options - Opciones adicionales.
   * @returns Respuesta HTTP normalizada.
   */
  public get<TResponse>(
    path: string,
    options?: HttpRequestOptions
  ): Promise<HttpResponse<TResponse>> {
    return this.execute<TResponse, undefined>('GET', path, undefined, options);
  }

  /**
   * Crea un recurso o ejecuta una operación.
   *
   * @typeParam TResponse - Contenido esperado.
   * @typeParam TBody - Cuerpo de la solicitud.
   * @param path - Ruta relativa.
   * @param body - Contenido enviado.
   * @param options - Opciones adicionales.
   * @returns Respuesta HTTP normalizada.
   */
  public post<TResponse, TBody>(
    path: string,
    body: TBody,
    options?: HttpRequestOptions
  ): Promise<HttpResponse<TResponse>> {
    return this.execute<TResponse, TBody>('POST', path, body, options);
  }

  /**
   * Reemplaza un recurso.
   *
   * @typeParam TResponse - Contenido esperado.
   * @typeParam TBody - Cuerpo de la solicitud.
   * @param path - Ruta relativa.
   * @param body - Nuevo contenido.
   * @param options - Opciones adicionales.
   * @returns Respuesta HTTP normalizada.
   */
  public put<TResponse, TBody>(
    path: string,
    body: TBody,
    options?: HttpRequestOptions
  ): Promise<HttpResponse<TResponse>> {
    return this.execute<TResponse, TBody>('PUT', path, body, options);
  }

  /**
   * Actualiza parcialmente un recurso.
   *
   * @typeParam TResponse - Contenido esperado.
   * @typeParam TBody - Cuerpo de la solicitud.
   * @param path - Ruta relativa.
   * @param body - Cambios solicitados.
   * @param options - Opciones adicionales.
   * @returns Respuesta HTTP normalizada.
   */
  public patch<TResponse, TBody>(
    path: string,
    body: TBody,
    options?: HttpRequestOptions
  ): Promise<HttpResponse<TResponse>> {
    return this.execute<TResponse, TBody>('PATCH', path, body, options);
  }

  /**
   * Elimina un recurso.
   *
   * @typeParam TResponse - Contenido esperado.
   * @param path - Ruta relativa.
   * @param options - Opciones adicionales.
   * @returns Respuesta HTTP normalizada.
   */
  public delete<TResponse>(
    path: string,
    options?: HttpRequestOptions
  ): Promise<HttpResponse<TResponse>> {
    return this.execute<TResponse, undefined>('DELETE', path, undefined, options);
  }

  /**
   * Consulta un recurso sin obtener su cuerpo.
   *
   * @param path - Ruta relativa.
   * @param options - Opciones adicionales.
   * @returns Respuesta HTTP sin contenido.
   */
  public async head(path: string, options?: HttpRequestOptions): Promise<HttpResponse<void>> {
    const response: HttpResponse<unknown> = await this.execute<unknown, undefined>(
      'HEAD',
      path,
      undefined,
      options
    );

    return {
      ...response,
      data: undefined,
    };
  }

  /**
   * Valida la configuración de una operación.
   *
   * @param path - Ruta relativa.
   * @param options - Opciones adicionales.
   * @param correlationId - Identificador de seguimiento.
   * @returns No devuelve contenido.
   * @throws HttpError cuando la configuración es inválida.
   */
  private validateRequest(path: string, options: HttpRequestOptions, correlationId: string): void {
    const validIdentifier = /^[a-zA-Z0-9_-]{1,128}$/;

    if (!validateRequestPath(path) || !validIdentifier.test(correlationId)) {
      throw new HttpError(
        'HTTP_INVALID_REQUEST',
        'La ruta o el identificador no es válido.',
        'unavailable'
      );
    }

    if (options.idempotencyKey !== undefined && !validIdentifier.test(options.idempotencyKey)) {
      throw new HttpError(
        'HTTP_INVALID_REQUEST',
        'La clave de idempotencia no es válida.',
        correlationId
      );
    }

    if (options.sessionContext !== undefined && !validIdentifier.test(options.sessionContext)) {
      throw new HttpError(
        'HTTP_INVALID_REQUEST',
        'El contexto de sesión no es válido.',
        correlationId
      );
    }

    this.validateTimeout(options.timeoutMs, correlationId);
  }

  /**
   * Valida un timeout personalizado.
   *
   * @param timeoutMs - Tiempo máximo por intento.
   * @param correlationId - Identificador de seguimiento.
   * @returns No devuelve contenido.
   * @throws HttpError cuando el valor no es válido.
   */
  private validateTimeout(timeoutMs: number | undefined, correlationId: string): void {
    if (timeoutMs === undefined) {
      return;
    }

    if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0 || timeoutMs > this.config.timeoutMs) {
      throw new HttpError(
        'HTTP_INVALID_REQUEST',
        'El timeout solicitado no es válido.',
        correlationId
      );
    }
  }

  /**
   * Verifica si la operación fue cancelada.
   *
   * @param signal - Señal de cancelación combinada.
   * @param correlationId - Identificador de seguimiento.
   * @returns No devuelve contenido.
   * @throws HttpError cuando la operación fue cancelada.
   */
  private assertActive(signal: AbortSignal, correlationId: string): void {
    if (!signal.aborted) {
      return;
    }

    const timedOut = signal.reason instanceof DOMException && signal.reason.name === 'TimeoutError';

    throw new HttpError(
      timedOut ? 'HTTP_TIMEOUT' : 'HTTP_CANCELLED',
      timedOut ? 'Se agotó el presupuesto de tiempo.' : 'La operación fue cancelada.',
      correlationId
    );
  }

  /**
   * Calcula el presupuesto restante.
   *
   * @param startedAt - Inicio de la operación.
   * @returns Tiempo restante en milisegundos.
   */
  private getRemainingBudget(startedAt: number): number {
    return Math.max(0, this.config.requestBudgetMs - (performance.now() - startedAt));
  }

  /**
   * Construye la configuración de un intento.
   *
   * @typeParam TBody - Cuerpo de la solicitud.
   * @param method - Método HTTP.
   * @param path - Ruta relativa.
   * @param body - Contenido enviado.
   * @param options - Opciones adicionales.
   * @param signal - Señal de cancelación.
   * @param correlationId - Identificador de seguimiento.
   * @param attempt - Número del intento.
   * @param remainingBudget - Tiempo restante.
   * @returns Configuración Axios del intento.
   */
  private createRequestConfig<TBody>(
    method: HttpMethod,
    path: string,
    body: TBody,
    options: HttpRequestOptions,
    signal: AbortSignal,
    correlationId: string,
    attempt: number,
    remainingBudget: number
  ): AxiosRequestConfigWithMetadata<TBody> {
    return {
      method,
      url: path,
      data: body,
      ...(options.sessionContext === undefined
        ? {}
        : { headers: { 'X-Session-Context': options.sessionContext } }),
      signal,
      timeout: Math.max(
        1,
        Math.floor(Math.min(options.timeoutMs ?? this.config.timeoutMs, remainingBudget))
      ),
      ...(options.params
        ? {
            params: options.params,
            paramsSerializer: {
              serialize: (): string => serializeQueryParams(options.params ?? {}),
            },
          }
        : {}),
      metadata: {
        correlationId,
        attempt,
        startedAt: performance.now(),
        ...(options.idempotencyKey !== undefined
          ? {
              idempotencyKey: options.idempotencyKey,
            }
          : {}),
      },
    };
  }

  /**
   * Determina y ejecuta la espera de recuperación.
   *
   * @param method - Método HTTP.
   * @param error - Error normalizado.
   * @param attempt - Número del intento fallido.
   * @param options - Opciones adicionales.
   * @param signal - Señal de cancelación.
   * @param startedAt - Inicio de la operación.
   * @returns Indica si se permite otro intento.
   */
  private async waitForRetry(
    method: HttpMethod,
    error: HttpError,
    attempt: number,
    options: HttpRequestOptions,
    signal: AbortSignal,
    startedAt: number
  ): Promise<boolean> {
    if (
      options.skipRetry ||
      !this.retryPolicy.shouldRetry(method, error, attempt, this.config.maxRetries)
    ) {
      return false;
    }

    const delay = calculateRetryDelay(
      attempt,
      this.config.retryBaseDelayMs,
      this.config.retryMaxDelayMs,
      error.retryAfterMs
    );

    if (delay >= this.getRemainingBudget(startedAt)) {
      return false;
    }

    try {
      await abortableDelay(delay, signal);
    } catch {
      this.assertActive(signal, error.correlationId);

      throw error;
    }

    return true;
  }

  /**
   * Ejecuta una operación HTTP completa.
   *
   * @typeParam TResponse - Contenido esperado.
   * @typeParam TBody - Cuerpo de la solicitud.
   * @param method - Método HTTP.
   * @param path - Ruta relativa.
   * @param body - Contenido enviado.
   * @param options - Opciones adicionales.
   * @returns Respuesta HTTP normalizada.
   * @throws HttpError cuando la operación falla.
   */
  private async execute<TResponse, TBody>(
    method: HttpMethod,
    path: string,
    body: TBody,
    options: HttpRequestOptions = {}
  ): Promise<HttpResponse<TResponse>> {
    const correlationId = options.correlationId ?? createCorrelationId();

    this.validateRequest(path, options, correlationId);

    const startedAt = performance.now();
    const signal: AbortSignal = createRequestBudget(this.config.requestBudgetMs, options.signal);
    let attempt = 1;

    while (true) {
      this.assertActive(signal, correlationId);

      const remainingBudget = this.getRemainingBudget(startedAt);

      if (remainingBudget <= 0) {
        throw new HttpError('HTTP_TIMEOUT', 'Se agotó el presupuesto de tiempo.', correlationId);
      }

      try {
        const requestConfig: AxiosRequestConfigWithMetadata<TBody> = this.createRequestConfig(
          method,
          path,
          body,
          options,
          signal,
          correlationId,
          attempt,
          remainingBudget
        );

        const response: AxiosResponse<TResponse, TBody> = await this.instance.request<
          TResponse,
          AxiosResponse<TResponse, TBody>,
          TBody
        >(requestConfig);

        this.assertActive(signal, correlationId);

        return {
          data: response.data,
          status: response.status,
          correlationId,
          attempts: attempt,
          durationMs: performance.now() - startedAt,
        };
      } catch (error) {
        this.assertActive(signal, correlationId);

        const normalized: HttpError = normalizeAxiosError(error, correlationId);
        const shouldRetry = await this.waitForRetry(
          method,
          normalized,
          attempt,
          options,
          signal,
          startedAt
        );

        if (!shouldRetry) {
          throw normalized;
        }

        attempt += 1;
      }
    }
  }
}
