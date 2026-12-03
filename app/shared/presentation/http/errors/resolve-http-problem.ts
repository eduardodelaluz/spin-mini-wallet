import { ApplicationError } from '@shared/application/errors/application.error';
import { DomainError } from '@shared/domain/errors/domain.error';
import type { ResolvedProblem } from '../contracts/resolved-problem.interface';
import { HttpRequestError } from './http-request.error';

/**
 * Normaliza un error para su representación HTTP.
 *
 * @param error - Error recibido.
 * @returns Problema normalizado.
 */
export function resolveHttpProblem(error: unknown): ResolvedProblem {
  if (error instanceof ApplicationError) {
    return {
      code: error.code,
      retryable: error.retryable,
    };
  }

  if (error instanceof DomainError || error instanceof HttpRequestError) {
    return {
      code: error.code,
      retryable: false,
    };
  }

  return {
    code: 'UNKNOWN_ERROR',
    retryable: false,
  };
}
