import type { NextResponse } from 'next/server';

import type { Result } from '@shared/domain/result/result.type';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { RequestContext } from '../contracts/request-context.interface';
import { createSuccessResponse } from './create-success-response';
import { createProblemResponse } from './create-problem-response';

/**
 * Transforma un resultado de aplicación
 * en una respuesta HTTP.
 *
 * @typeParam TData - Tipo del contenido exitoso.
 * @param result - Resultado del caso de uso.
 * @param context - Contexto HTTP.
 * @param status - Código HTTP de éxito.
 * @returns Respuesta HTTP normalizada.
 */
export function respondWithResult<TData>(
  result: Result<TData, OperationError>,
  context: RequestContext,
  status: 200 | 201 = 200
): NextResponse {
  if (!result.ok) {
    return createProblemResponse(result.error, context);
  }

  return createSuccessResponse(result.value, context, status);
}
