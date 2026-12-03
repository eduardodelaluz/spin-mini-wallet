import 'server-only';

import { cookies } from 'next/headers';

import { getSessionConfig } from '@config/security/get-session-config';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';
import { getSessionCookieName } from '@shared/presentation/http/security/get-session-cookie-name';
import { getSessionService } from './get-session-service';

/**
 * Verifica la sesión asociada a la petición de una página.
 *
 * @returns Sesión válida o `null` si la cookie falta o es inválida.
 */
export async function getPageSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const { secureCookie } = getSessionConfig();
  const token = cookieStore.get(getSessionCookieName(secureCookie))?.value;

  return token ? getSessionService().verify(token) : null;
}
