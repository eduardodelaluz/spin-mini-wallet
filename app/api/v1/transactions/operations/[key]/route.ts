import type { NextRequest, NextResponse } from 'next/server';

import type { DynamicRouteContext } from '@shared/presentation/http/contracts/dynamic-route-context.interface';
import { withAuthenticatedHandler } from '@composition/http/with-authenticated-handler';
import { getOperationStatusUseCase } from '@composition/use-cases/get-operation-status-use-case';
import { respondWithResult } from '@shared/presentation/http/responses/respond-with-result';
import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { OperationStatus } from '@modules/transactions/application/get-operation-status/contracts/operation-status.type';
import type { OperationError } from '@shared/application/types/operation-error.type';

/**
 * Consulta el estado de una transferencia.
 *
 * @param request - Solicitud HTTP.
 * @param routeContext - Parámetros dinámicos.
 * @returns Estado verificable de la operación.
 */
export async function GET(
  request: NextRequest,
  routeContext: DynamicRouteContext<{
    /**
     * Clave de idempotencia de la operación consultada.
     *
     * @remarks
     * Tipo: `string`. Acceso: público por contrato.
     * Mutabilidad: solo lectura.
     */
    readonly key: string;
  }>
): Promise<NextResponse<unknown>> {
  return withAuthenticatedHandler(
    async (_request: NextRequest, context: RequestContext, session: Session) => {
      const { key } = await routeContext.params;

      const result: Result<OperationStatus, OperationError> =
        await getOperationStatusUseCase().execute({
          userId: session.userId,
          idempotencyKey: key,
        });

      return respondWithResult(result, context);
    }
  )(request);
}
