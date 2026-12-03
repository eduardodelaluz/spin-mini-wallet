import type { NextRequest, NextResponse } from 'next/server';

import { getSessionConfig } from '@config/security/get-session-config';
import { withApiHandler } from '@shared/presentation/http/handlers/with-api-handler';
import { assertTrustedOrigin } from '@shared/presentation/http/security/assert-trusted-origin';
import { createEmptyResponse } from '@shared/presentation/http/responses/create-empty-response';
import { clearSessionCookie } from '@shared/presentation/http/security/clear-session-cookie';
import type { SessionConfig } from '@config/security/session-config.interface';
import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';

/**
 * Finaliza la sesión local del usuario.
 *
 * @remarks
 * Permite eliminar una cookie incluso
 * cuando la sesión ya expiró.
 */
export const POST = withApiHandler(
  async (request: NextRequest, context: RequestContext): Promise<NextResponse<unknown>> => {
    const config: SessionConfig = getSessionConfig();

    assertTrustedOrigin(request, config.origin);

    const response: NextResponse<unknown> = createEmptyResponse(context);

    clearSessionCookie(response, config);

    return response;
  }
);
