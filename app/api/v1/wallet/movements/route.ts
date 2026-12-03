import { withAuthenticatedHandler } from '@composition/http/with-authenticated-handler';
import { getMovementsUseCase } from '@composition/use-cases/get-movements-use-case';
import { parseMovementsLimit } from '@modules/wallet/presentation/http/parse-movements-limit';
import { respondWithResult } from '@shared/presentation/http/responses/respond-with-result';
import type { NextRequest, NextResponse } from 'next/server';
import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { Transaction } from '@modules/transactions/domain/entities/transaction.entity';
import type { OperationError } from '@shared/application/types/operation-error.type';

/**
 * Recupera los movimientos recientes
 * de la cartera autenticada.
 */
export const GET = withAuthenticatedHandler(
  async (
    request: NextRequest,
    context: RequestContext,
    session: Session
  ): Promise<NextResponse<unknown>> => {
    const limit = parseMovementsLimit(request.nextUrl.searchParams.get('limit'));

    const result: Result<readonly Transaction[], OperationError> =
      await getMovementsUseCase().execute({
        userId: session.userId,
        limit,
      });

    return respondWithResult(result, context);
  }
);
