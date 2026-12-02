import type { HttpMethod } from '@shared/application/ports/http/http-method.type';
import type { RetryPolicy } from '../contracts/retry-policy.interface';
import type { HttpError } from '../errors/http-error';

/**
 * Métodos permitidos para reintentos automáticos.
 *
 * @remarks
 * - Tipo: `ReadonlySet<HttpMethod>`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura.
 */
const RETRYABLE_METHODS: ReadonlySet<HttpMethod> = new Set(['GET', 'HEAD']);

/**
 * Estados HTTP considerados recuperables.
 *
 * @remarks
 * - Tipo: `ReadonlySet<number>`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura.
 */
const RETRYABLE_STATUS: ReadonlySet<number> = new Set([408, 429, 500, 502, 503, 504]);

/**
 * Implementa una política conservadora
 * de reintentos para servicios HTTP.
 *
 * @remarks
 * Las operaciones de escritura nunca se
 * reintentan automáticamente.
 */
export class DefaultRetryPolicy implements RetryPolicy {
  /**
   * Evalúa si se permite un nuevo intento.
   *
   * @param method - Método HTTP.
   * @param error - Error normalizado.
   * @param attempt - Número del intento fallido.
   * @param maxRetries - Reintentos adicionales permitidos.
   * @returns Indica si debe reintentarse.
   */
  public shouldRetry(
    method: HttpMethod,
    error: HttpError,
    attempt: number,
    maxRetries: number
  ): boolean {
    if (!RETRYABLE_METHODS.has(method) || attempt > maxRetries) {
      return false;
    }

    if (error.status !== null) {
      return RETRYABLE_STATUS.has(error.status);
    }

    return error.code === 'HTTP_NETWORK_ERROR' || error.code === 'HTTP_TIMEOUT';
  }
}
