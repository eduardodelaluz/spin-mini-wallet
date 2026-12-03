import type { NextRequest, NextResponse } from 'next/server';

import { withAuthenticatedHandler } from '@composition/http/with-authenticated-handler';
import { getConfirmTransactionUseCase } from '@composition/use-cases/get-confirm-transaction-use-case';
import { parseJsonBody } from '@shared/presentation/http/validation/parse-json-body';
import { respondWithResult } from '@shared/presentation/http/responses/respond-with-result';
import { requireIdempotencyKey } from '@modules/transactions/presentation/http/require-idempotency-key';
import { CONFIRM_TRANSACTION_REQUEST_SCHEMA } from '@modules/transactions/presentation/http/confirm-transaction-request.schema';
import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';
import type { ConfirmTransactionRequest } from '@modules/transactions/presentation/http/contracts/confirm-transaction-request.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { TransactionReceipt } from '@modules/transactions/application/confirm-transaction/contracts/transaction-receipt.interface';
import type { OperationError } from '@shared/application/types/operation-error.type';

/**
 * Confirma una transferencia financiera simulada.
 *
 * @remarks
 * La identidad del propietario proviene
 * exclusivamente de la sesión.
 */
export const POST = withAuthenticatedHandler(
  async (
    request: NextRequest,
    context: RequestContext,
    session: Session
  ): Promise<NextResponse<unknown>> => {
    const idempotencyKey = requireIdempotencyKey(request);
    const input: ConfirmTransactionRequest = await parseJsonBody(
      request,
      CONFIRM_TRANSACTION_REQUEST_SCHEMA
    );
    const result: Result<TransactionReceipt, OperationError> =
      await getConfirmTransactionUseCase().execute({
        userId: session.userId,
        recipientId: input.recipientId,
        amountInCents: input.amountInCents,
        idempotencyKey,
      });

    return respondWithResult(result, context);
  }
);
