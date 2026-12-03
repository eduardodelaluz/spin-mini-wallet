import type { ValidationResult } from 'joi';

import type { ProblemDetails } from '../contracts/problem-details.interface';
import { PROBLEM_DETAILS_SCHEMA } from './problem-details.schema';

/**
 * Intenta interpretar un error recibido
 * desde el BFF.
 *
 * @param payload - Información recibida.
 * @returns Problema válido o null.
 */
export function parseProblemDetails(payload: unknown): ProblemDetails | null {
  const result: ValidationResult<ProblemDetails> = PROBLEM_DETAILS_SCHEMA.validate(payload, {
    convert: false,
    allowUnknown: true,
  });

  return result.error ? null : result.value;
}
