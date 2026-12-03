import type { NextRequest, NextResponse } from 'next/server';

import type { ApiHandler } from '../contracts/api-handler.type';
import { createRequestContext } from './create-request-context';
import { createProblemResponse } from '../responses/create-problem-response';
import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';

/**
 * Agrega seguimiento y manejo centralizado
 * de errores a un handler HTTP.
 *
 * @param handler - Operación que será ejecutada.
 * @returns Handler compatible con Next.js.
 */
export function withApiHandler(
  handler: ApiHandler
): (request: NextRequest) => Promise<NextResponse> {
  return async (request: NextRequest): Promise<NextResponse<unknown>> => {
    const context: RequestContext = createRequestContext(request);

    try {
      return await handler(request, context);
    } catch (error) {
      return createProblemResponse(error, context);
    }
  };
}
