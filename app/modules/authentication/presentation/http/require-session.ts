import 'server-only';
import type { NextRequest } from 'next/server';

import type { Session } from '@modules/authentication/application/session/contracts/session.interface';
import type { SessionServicePort } from '@modules/authentication/application/ports/session-service.port';
import { ApplicationError } from '@shared/application/errors/application.error';
import { getSessionCookieName } from '@shared/presentation/http/security/get-session-cookie-name';

/**
 * Recupera una sesión válida desde una cookie.
 *
 * @param request - Solicitud recibida.
 * @param service - Servicio de sesiones.
 * @param secure - Indica el tipo de cookie.
 * @returns Sesión verificada.
 * @throws ApplicationError si la sesión no es válida.
 */
export async function requireSession(
  request: NextRequest,
  service: SessionServicePort,
  secure: boolean
): Promise<Session> {
  const token: string | undefined = request.cookies.get(getSessionCookieName(secure))?.value;

  if (!token) {
    throw new ApplicationError('UNAUTHORIZED', 'La sesión no está disponible.');
  }

  const session: Session | null = await service.verify(token);

  if (!session) {
    throw new ApplicationError('UNAUTHORIZED', 'La sesión no es válida.');
  }

  return session;
}
