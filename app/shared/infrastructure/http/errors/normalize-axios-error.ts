import axios from 'axios';

import { parseProblemDetails } from '@shared/presentation/http/validation/parse-problem-details';
import { HttpError } from './http-error';
import type { HttpErrorCode } from './http-error-code.type';
import { TRANSPORT_ERROR_CODES } from '@shared/infrastructure/http/errors/transport-error-codes.constant';

/**
 * Relaciona estados HTTP con códigos internos.
 *
 * @remarks
 * - Tipo: `Readonly<Partial<Record<number, HttpErrorCode>>>`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura.
 */
const STATUS_CODES: Readonly<Partial<Record<number, HttpErrorCode>>> = Object.freeze({
  400: 'HTTP_BAD_REQUEST',
  401: 'HTTP_UNAUTHORIZED',
  403: 'HTTP_FORBIDDEN',
  404: 'HTTP_NOT_FOUND',
  408: 'HTTP_TIMEOUT',
  409: 'HTTP_CONFLICT',
  422: 'HTTP_VALIDATION_ERROR',
  429: 'HTTP_RATE_LIMIT',
  504: 'HTTP_TIMEOUT',
});

/**
 * Define mensajes seguros para los errores HTTP.
 *
 * @remarks
 * - Tipo: `Readonly<Record<HttpErrorCode, string>>`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura.
 */
const ERROR_MESSAGES: Readonly<Record<HttpErrorCode, string>> = Object.freeze({
  HTTP_BAD_REQUEST: 'La solicitud no es válida.',
  HTTP_UNAUTHORIZED: 'La sesión no es válida.',
  HTTP_FORBIDDEN: 'La operación no está autorizada.',
  HTTP_NOT_FOUND: 'El recurso no existe.',
  HTTP_CONFLICT: 'Existe un conflicto en la operación.',
  HTTP_VALIDATION_ERROR: 'Los datos no son válidos.',
  HTTP_RATE_LIMIT: 'Se alcanzó el límite de solicitudes.',
  HTTP_SERVER_ERROR: 'El servicio no está disponible.',
  HTTP_NETWORK_ERROR: 'No fue posible establecer comunicación.',
  HTTP_TIMEOUT: 'Se agotó el tiempo de espera.',
  HTTP_CANCELLED: 'La solicitud fue cancelada.',
  HTTP_INVALID_RESPONSE: 'La respuesta del servicio no es válida.',
  HTTP_INVALID_REQUEST: 'La configuración de la solicitud no es válida.',
  HTTP_UNKNOWN_ERROR: 'Ocurrió un error inesperado.',
});

/**
 * Interpreta el encabezado Retry-After.
 *
 * @param value - Valor recibido del servicio.
 * @returns Espera en milisegundos o null.
 */
function parseRetryAfter(value: unknown): number | null {
  if (typeof value !== 'string' && typeof value !== 'number') {
    return null;
  }

  const text = String(value).trim();

  if (/^\d+$/.test(text)) {
    const duration = Number(text) * 1000;

    return Number.isSafeInteger(duration) ? duration : null;
  }

  const timestamp = Date.parse(text);

  return Number.isFinite(timestamp) ? Math.max(0, timestamp - Date.now()) : null;
}

/**
 * Obtiene el código asociado con un estado HTTP.
 *
 * @param status - Estado devuelto por el servicio.
 * @returns Código interno normalizado.
 */
function resolveStatusCode(status: number): HttpErrorCode {
  return STATUS_CODES[status] ?? (status >= 500 ? 'HTTP_SERVER_ERROR' : 'HTTP_UNKNOWN_ERROR');
}

/**
 * Clasifica errores de transporte Axios.
 *
 * @param error - Error recibido.
 * @returns Código normalizado.
 */
function resolveTransportCode(error: unknown): HttpErrorCode {
  if (!axios.isAxiosError(error)) {
    return 'HTTP_UNKNOWN_ERROR';
  }

  const transportCode: HttpErrorCode | undefined = TRANSPORT_ERROR_CODES.get(error.code ?? '');

  if (error.message === 'Network Error') {
    return 'HTTP_NETWORK_ERROR';
  }

  return transportCode ?? (error.request ? 'HTTP_NETWORK_ERROR' : 'HTTP_UNKNOWN_ERROR');
}

/**
 * Convierte un error desconocido en HttpError.
 *
 * @remarks
 * No propaga cuerpos HTTP, cookies, encabezados
 * sensibles ni configuraciones de Axios.
 *
 * @param error - Error original.
 * @param correlationId - Identificador de seguimiento.
 * @returns Error HTTP normalizado.
 */
export function normalizeAxiosError(error: unknown, correlationId: string): HttpError {
  if (error instanceof HttpError) {
    return error;
  }

  if (axios.isAxiosError(error) && error.response) {
    const status = error.response.status;
    const code: HttpErrorCode = resolveStatusCode(status);
    const contentType = error.response.headers['content-type'];
    const problem =
      typeof contentType === 'string' &&
      contentType.split(';')[0]?.trim() === 'application/problem+json'
        ? parseProblemDetails(error.response.data)
        : null;
    const problemCode =
      problem &&
      problem.status === status &&
      problem.type ===
        `urn:spin-mini-wallet:problem:${problem.code.toLowerCase().replaceAll('_', '-')}`
        ? problem.code
        : null;

    return new HttpError(
      code,
      ERROR_MESSAGES[code],
      correlationId,
      status,
      parseRetryAfter(error.response.headers['retry-after']),
      problemCode
    );
  }

  const code: HttpErrorCode = resolveTransportCode(error);

  return new HttpError(code, ERROR_MESSAGES[code], correlationId);
}
