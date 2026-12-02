/**
 * Identifica los errores normalizados
 * de la infraestructura HTTP.
 */
export type HttpErrorCode =
  | 'HTTP_BAD_REQUEST'
  | 'HTTP_UNAUTHORIZED'
  | 'HTTP_FORBIDDEN'
  | 'HTTP_NOT_FOUND'
  | 'HTTP_CONFLICT'
  | 'HTTP_VALIDATION_ERROR'
  | 'HTTP_RATE_LIMIT'
  | 'HTTP_SERVER_ERROR'
  | 'HTTP_NETWORK_ERROR'
  | 'HTTP_TIMEOUT'
  | 'HTTP_CANCELLED'
  | 'HTTP_INVALID_RESPONSE'
  | 'HTTP_INVALID_REQUEST'
  | 'HTTP_UNKNOWN_ERROR';
