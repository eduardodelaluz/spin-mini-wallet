import type { HttpMethod } from '@shared/application/ports/http/http-method.type';
import type { HttpError } from '../errors/http-error';

/**
 * Define una estrategia de recuperación
 * para solicitudes HTTP fallidas.
 */
export interface RetryPolicy {
  /**
   * Determina si una solicitud puede reintentarse.
   *
   * @param method - Método HTTP.
   * @param error - Error normalizado.
   * @param attempt - Número del intento fallido.
   * @param maxRetries - Reintentos adicionales permitidos.
   * @returns Indica si se permite otro intento.
   */
  shouldRetry(method: HttpMethod, error: HttpError, attempt: number, maxRetries: number): boolean;
}
