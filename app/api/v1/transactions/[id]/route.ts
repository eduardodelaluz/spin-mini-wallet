import type { NextRequest, NextResponse } from 'next/server';

import type { DynamicRouteContext } from '@shared/presentation/http/contracts/dynamic-route-context.interface';
import { withAuthenticatedHandler } from '@composition/http/with-authenticated-handler';
import { getTransactionReceiptUseCase } from '@composition/use-cases/get-transaction-receipt-use-case';
import { requireResourceId } from '@shared/presentation/http/validation/require-resource-id';
import { respondWithResult } from '@shared/presentation/http/responses/respond-with-result';
import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { TransactionReceipt } from '@modules/transactions/application/confirm-transaction/contracts/transaction-receipt.interface';
import type { OperationError } from '@shared/application/types/operation-error.type';

/**
 * Recupera el comprobante de una transferencia.
 *
 * @param request - Solicitud HTTP.
 * @param routeContext - Parámetros dinámicos.
 * @returns Comprobante o problema HTTP.
 */
export async function GET(
  request: NextRequest,
  routeContext: DynamicRouteContext<{
    /**
     *
     */
    id: string;
  }>
): Promise<NextResponse<unknown>> {
  return withAuthenticatedHandler(
    async (
      _request: NextRequest,
      context: RequestContext,
      session: Session
    ): Promise<NextResponse<unknown>> => {
      const params = await routeContext.params;
      const transactionId = requireResourceId(params.id);
      const result: Result<TransactionReceipt, OperationError> =
        await getTransactionReceiptUseCase().execute({
          userId: session.userId,
          transactionId,
        });

      return respondWithResult(result, context);
    }
  )(request);
}
