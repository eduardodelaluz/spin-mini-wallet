import { ApplicationError } from '@shared/application/errors/application.error';
import type { ApplicationErrorCode } from '@shared/application/errors/application-error-code.type';
import type { HttpErrorCode } from './http-error-code.type';
import { HttpError } from './http-error';

/**
 * Relaciona errores HTTP con errores de aplicación.
 *
 * @remarks
 * - Tipo: `Readonly<Record<HttpErrorCode, ApplicationErrorCode>>`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura.
 */
const ERROR_CODES: Readonly<Record<HttpErrorCode, ApplicationErrorCode>> = Object.freeze({
  HTTP_BAD_REQUEST: 'INVALID_INPUT',
  HTTP_UNAUTHORIZED: 'UNAUTHORIZED',
  HTTP_FORBIDDEN: 'FORBIDDEN',
  HTTP_NOT_FOUND: 'NOT_FOUND',
  HTTP_CONFLICT: 'UNKNOWN_ERROR',
  HTTP_VALIDATION_ERROR: 'INVALID_INPUT',
  HTTP_RATE_LIMIT: 'SERVICE_UNAVAILABLE',
  HTTP_SERVER_ERROR: 'SERVICE_UNAVAILABLE',
  HTTP_NETWORK_ERROR: 'NETWORK_ERROR',
  HTTP_TIMEOUT: 'TIMEOUT',
  HTTP_CANCELLED: 'CANCELLED',
  HTTP_INVALID_RESPONSE: 'INVALID_RESPONSE',
  HTTP_INVALID_REQUEST: 'INVALID_INPUT',
  HTTP_UNKNOWN_ERROR: 'UNKNOWN_ERROR',
});

/**
 * Identifica errores potencialmente recuperables.
 *
 * @remarks
 * - Tipo: `ReadonlySet<ApplicationErrorCode>`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura mediante el contrato.
 */
const RECOVERABLE_ERRORS: ReadonlySet<ApplicationErrorCode> = new Set([
  'NETWORK_ERROR',
  'TIMEOUT',
  'SERVICE_UNAVAILABLE',
]);

/**
 * Convierte un error de transporte en un error
 * reconocido por la capa de aplicación.
 *
 * @param error - Error producido por infraestructura.
 * @returns Error de aplicación normalizado.
 */
export function mapHttpError(error: unknown): ApplicationError {
  if (error instanceof ApplicationError) {
    return error;
  }

  if (!(error instanceof HttpError)) {
    return new ApplicationError('UNKNOWN_ERROR', 'No fue posible completar la operación.');
  }

  const code: ApplicationErrorCode = ERROR_CODES[error.code];

  return new ApplicationError(code, error.message, RECOVERABLE_ERRORS.has(code));
}
