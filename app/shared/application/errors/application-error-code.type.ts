/**
 * Identifica problemas durante la ejecución
 * de operaciones de aplicación.
 */
export type ApplicationErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'UNKNOWN_ERROR'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'IDEMPOTENCY_CONFLICT';
