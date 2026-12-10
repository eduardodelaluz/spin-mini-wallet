import type { NextRequest, NextResponse } from 'next/server';

import { withAuthenticatedHandler } from '@composition/http/with-authenticated-handler';
import { assertSessionContext } from '@shared/presentation/http/security/assert-session-context';
import { createEmptyResponse } from '@shared/presentation/http/responses/create-empty-response';
import {
  getConfirmTransactionUseCase,
  getTransferExecutionAdapter,
} from '@composition/use-cases/get-confirm-transaction-use-case';
import { parseJsonBody } from '@shared/presentation/http/validation/parse-json-body';
import { respondWithResult } from '@shared/presentation/http/responses/respond-with-result';
import { requireIdempotencyKey } from '@modules/transactions/presentation/http/require-idempotency-key';
import { CONFIRM_TRANSACTION_REQUEST_SCHEMA } from '@modules/transactions/presentation/http/confirm-transaction-request.schema';
import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';
import type { ConfirmTransactionRequest } from '@modules/transactions/presentation/http/contracts/confirm-transaction-request.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { ConfirmTransactionInput } from '@modules/transactions/application/confirm-transaction/contracts/confirm-transaction-input.interface';
import type { TransactionReceipt } from '@modules/transactions/application/confirm-transaction/contracts/transaction-receipt.interface';
import type { OperationError } from '@shared/application/types/operation-error.type';

/**
 * Valida la solicitud y la vincula a la sesión que abrió el flujo.
 *
 * @param request - Solicitud HTTP de escritura.
 * @param session - Sesión validada por el BFF.
 * @returns Entrada de transferencia con titular autenticado.
 */
async function readConfirmation(
  request: NextRequest,
  session: Session
): Promise<ConfirmTransactionInput> {
  assertSessionContext(request, session.id);
  const idempotencyKey = requireIdempotencyKey(request);
  const input: ConfirmTransactionRequest = await parseJsonBody(
    request,
    CONFIRM_TRANSACTION_REQUEST_SCHEMA
  );

  return { ...input, userId: session.userId, idempotencyKey };
}

/**
 * Reserva la clave y el payload sin debitar la cartera.
 */
export const PUT = withAuthenticatedHandler(async (request, context, session) => {
  const input = await readConfirmation(request, session);
  await getTransferExecutionAdapter().prepare(input);

  return createEmptyResponse(context);
});

/**
 * Confirma una transferencia simulada después de verificar la reserva persistida.
 */
export const POST = withAuthenticatedHandler(
  async (
    request: NextRequest,
    context: RequestContext,
    session: Session
  ): Promise<NextResponse<unknown>> => {
    const input = await readConfirmation(request, session);
    const result: Result<TransactionReceipt, OperationError> =
      await getConfirmTransactionUseCase().execute(input);

    return respondWithResult(result, context);
  }
);
