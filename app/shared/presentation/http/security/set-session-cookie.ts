import 'server-only';
import type { NextResponse } from 'next/server';

import type { SessionConfig } from '@config/security/session-config.interface';
import { getSessionCookieName } from './get-session-cookie-name';

/**
 * Agrega una cookie de sesión a la respuesta.
 *
 * @param response - Respuesta HTTP.
 * @param token - Token firmado.
 * @param config - Configuración de sesión.
 * @returns No devuelve contenido.
 */
export function setSessionCookie(
  response: NextResponse,
  token: string,
  config: SessionConfig
): void {
  response.cookies.set({
    name: getSessionCookieName(config.secureCookie),
    value: token,
    httpOnly: true,
    secure: config.secureCookie,
    sameSite: 'lax',
    path: '/',
    maxAge: config.ttlSeconds,
  });
}
