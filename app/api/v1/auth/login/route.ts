import type { NextRequest } from 'next/server';

import { getSessionConfig } from '@config/security/get-session-config';
import { getSessionService } from '@composition/security/get-session-service';
import { getLoginUseCase } from '@composition/use-cases/get-login-use-case';
import { withApiHandler } from '@shared/presentation/http/handlers/with-api-handler';
import { assertTrustedOrigin } from '@shared/presentation/http/security/assert-trusted-origin';
import { parseJsonBody } from '@shared/presentation/http/validation/parse-json-body';
import { createSuccessResponse } from '@shared/presentation/http/responses/create-success-response';
import { setSessionCookie } from '@shared/presentation/http/security/set-session-cookie';
import { ApplicationError } from '@shared/application/errors/application.error';
import { LOGIN_REQUEST_SCHEMA } from '@modules/authentication/presentation/http/login-request.schema';
import type { SessionConfig } from '@config/security/session-config.interface';
import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';
import type { LoginRequest } from '@modules/authentication/presentation/http/contracts/login-request.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { User } from '@modules/authentication/domain/entities/user.entity';
import type { OperationError } from '@shared/application/types/operation-error.type';

/**
 * Ejecuta el inicio de sesión simulado.
 *
 * @remarks
 * Establece una cookie HttpOnly cuando
 * el usuario es reconocido.
 */
export const POST = withApiHandler(async (request: NextRequest, context: RequestContext) => {
  const config: SessionConfig = getSessionConfig();

  assertTrustedOrigin(request, config.origin);

  const input: LoginRequest = await parseJsonBody(request, LOGIN_REQUEST_SCHEMA);
  const result: Result<User, OperationError> = await getLoginUseCase().execute(
    input.identifier.toLowerCase()
  );

  if (!result.ok) {
    if (result.error.code === 'NOT_FOUND') {
      throw new ApplicationError('UNAUTHORIZED', 'No fue posible iniciar sesión.');
    }

    throw result.error;
  }

  const user: User = result.value;
  const token = await getSessionService().create(user.id);

  const response = createSuccessResponse(
    {
      user: {
        id: user.id,
        name: user.name,
      },
    },
    context
  );

  setSessionCookie(response, token, config);

  return response;
});
