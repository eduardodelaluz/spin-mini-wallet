import type { NextRequest, NextResponse } from 'next/server';

import { withAuthenticatedHandler } from '@composition/http/with-authenticated-handler';
import { getWalletUseCase } from '@composition/use-cases/get-wallet-use-case';
import { respondWithResult } from '@shared/presentation/http/responses/respond-with-result';
import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { Wallet } from '@modules/wallet/domain/entities/wallet.entity';
import type { OperationError } from '@shared/application/types/operation-error.type';

/**
 * Recupera la cartera del usuario autenticado.
 *
 * @remarks
 * El propietario se obtiene exclusivamente
 * desde la sesión verificada.
 */
export const GET = withAuthenticatedHandler(
  async (
    _request: NextRequest,
    context: RequestContext,
    session: Session
  ): Promise<NextResponse<unknown>> => {
    const result: Result<Wallet, OperationError> = await getWalletUseCase().execute(session.userId);

    return respondWithResult(result, context);
  }
);
