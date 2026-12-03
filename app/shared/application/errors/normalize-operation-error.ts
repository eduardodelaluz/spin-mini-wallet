import { DomainError } from '@shared/domain/errors/domain.error';
import type { OperationError } from '../types/operation-error.type';
import { ApplicationError } from './application.error';

/**
 * Normaliza un error producido durante
 * la ejecución de un caso de uso.
 *
 * @param error - Error original.
 * @returns Error reconocido por la aplicación.
 */
export function normalizeOperationError(error: unknown): OperationError {
  if (error instanceof DomainError || error instanceof ApplicationError) {
    return error;
  }

  return new ApplicationError('UNKNOWN_ERROR', 'Ocurrió un error inesperado.', false);
}
