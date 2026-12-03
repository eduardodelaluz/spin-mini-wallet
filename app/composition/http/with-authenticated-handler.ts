import 'server-only';
import type { NextRequest, NextResponse } from 'next/server';

import { getSessionConfig } from '@config/security/get-session-config';
import { getSessionService } from '@composition/security/get-session-service';
import { withApiHandler } from '@shared/presentation/http/handlers/with-api-handler';
import { assertTrustedOrigin } from '@shared/presentation/http/security/assert-trusted-origin';
import { requireSession } from '@modules/authentication/presentation/http/require-session';
import type { AuthenticatedApiHandler } from '@modules/authentication/presentation/http/contracts/authenticated-api-handler.type';
import type { RequestContext } from '@shared/presentation/http/contracts/request-context.interface';
import type { SessionConfig } from '@config/security/session-config.interface';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';

/**
 * Métodos que no deben modificar información.
 *
 * @remarks
 * - Tipo: `ReadonlySet<string>`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura mediante el contrato.
 */
const SAFE_METHODS: ReadonlySet<string> = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Protege una operación mediante validación
 * de origen y sesión.
 *
 * @param handler - Operación protegida.
 * @returns Handler compatible con Next.js.
 */
export function withAuthenticatedHandler(
  handler: AuthenticatedApiHandler
): (request: NextRequest) => Promise<NextResponse> {
  return withApiHandler(
    async (request: NextRequest, context: RequestContext): Promise<NextResponse<unknown>> => {
      const config: SessionConfig = getSessionConfig();

      if (!SAFE_METHODS.has(request.method)) {
        assertTrustedOrigin(request, config.origin);
      }

      const session: Session = await requireSession(
        request,
        getSessionService(),
        config.secureCookie
      );

      return handler(request, context, session);
    }
  );
}
