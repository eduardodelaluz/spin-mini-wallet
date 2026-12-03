import type { ApplicationErrorCode } from '@shared/application/errors/application-error-code.type';
import type { DomainErrorCode } from '@shared/domain/errors/domain-error-code.type';

/**
 * Agrupa los códigos de error que pueden
 * representarse mediante respuestas HTTP.
 */
export type HttpProblemCode =
  | ApplicationErrorCode
  | DomainErrorCode
  | 'INVALID_JSON'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'PAYLOAD_TOO_LARGE'
  | 'ORIGIN_NOT_ALLOWED';
