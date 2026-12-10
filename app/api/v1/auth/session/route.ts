import type { NextRequest } from 'next/server';

import { assertSessionContext } from '@shared/presentation/http/security/assert-session-context';
import { withAuthenticatedHandler } from '@composition/http/with-authenticated-handler';
import { getUserUseCase } from '@composition/use-cases/get-user-use-case';
import { createSuccessResponse } from '@shared/presentation/http/responses/create-success-response';
import { ApplicationError } from '@shared/application/errors/application.error';
import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { User } from '@modules/authentication/domain/entities/user.entity';
import type { OperationError } from '@shared/application/types/operation-error.type';

/**
 * Recupera la información pública
 * del usuario asociado con la sesión.
 */
export const GET = withAuthenticatedHandler(
  async (request: NextRequest, context: RequestContext, session: Session) => {
    if (request.headers.has('X-Session-Context')) {
      assertSessionContext(request, session.id);
    }
    const result: Result<User, OperationError> = await getUserUseCase().execute(session.userId);

    if (!result.ok) {
      if (result.error.code === 'NOT_FOUND') {
        throw new ApplicationError('UNAUTHORIZED', 'La sesión ya no es válida.');
      }

      throw result.error;
    }

    return createSuccessResponse(
      {
        user: {
          id: result.value.id,
          name: result.value.name,
        },
        expiresAt: session.expiresAt,
      },
      context
    );
  }
);
