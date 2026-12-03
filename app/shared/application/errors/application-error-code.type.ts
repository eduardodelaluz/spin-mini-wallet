/**
 * Identifica los errores que pueden producirse
 * durante la ejecución de una operación.
 *
 * @remarks
 * Es independiente de protocolos de comunicación
 * y bibliotecas de infraestructura.
 */
export type ApplicationErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'UNKNOWN_ERROR'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'IDEMPOTENCY_CONFLICT'
  | 'INVALID_INPUT'
  | 'INVALID_RESPONSE'
  | 'CANCELLED'
  | 'FORBIDDEN'
  | 'CONTACT_ALREADY_EXISTS'
  | 'SERVICE_UNAVAILABLE'
  | 'TRANSACTION_OUTCOME_UNKNOWN';
