import 'server-only';
import type { NextResponse } from 'next/server';

import type { SessionConfig } from '@config/security/session-config.interface';
import { getSessionCookieName } from './get-session-cookie-name';

/**
 * Invalida la cookie almacenada en el navegador.
 *
 * @param response - Respuesta HTTP.
 * @param config - Configuración de sesión.
 * @returns No devuelve contenido.
 */
export function clearSessionCookie(response: NextResponse, config: SessionConfig): void {
  response.cookies.set({
    name: getSessionCookieName(config.secureCookie),
    value: '',
    httpOnly: true,
    secure: config.secureCookie,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
    expires: new Date(0),
  });
}
