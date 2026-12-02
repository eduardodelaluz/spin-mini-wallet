import type { HttpErrorCode } from '@shared/infrastructure/http/errors/http-error-code.type';

/**
 * Correspondencia entre los códigos de error de transporte
 * de Axios y los códigos de error HTTP de la aplicación.
 */
export const TRANSPORT_ERROR_CODES: ReadonlyMap<string, HttpErrorCode> = new Map<
  string,
  HttpErrorCode
>([
  ['ERR_CANCELED', 'HTTP_CANCELLED'],

  // Errores de tiempo de espera.
  ['ECONNABORTED', 'HTTP_TIMEOUT'],
  ['ETIMEDOUT', 'HTTP_TIMEOUT'],

  // Errores de conectividad.
  ['ERR_NETWORK', 'HTTP_NETWORK_ERROR'],
  ['ECONNREFUSED', 'HTTP_NETWORK_ERROR'],
  ['ECONNRESET', 'HTTP_NETWORK_ERROR'],
  ['ENOTFOUND', 'HTTP_NETWORK_ERROR'],
  ['EAI_AGAIN', 'HTTP_NETWORK_ERROR'],
]);
