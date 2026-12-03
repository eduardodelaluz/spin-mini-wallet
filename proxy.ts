import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { resolveNavigationRedirect } from '@modules/authentication/presentation/navigation/resolve-navigation-redirect';
import { getSessionConfig } from '@config/security/get-session-config';
import { getSessionCookieName } from '@shared/presentation/http/security/get-session-cookie-name';

/**
 * Intercepta solicitudes de navegación protegidas.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Realiza una comprobación preliminar de la
 * existencia de la cookie de sesión.
 *
 * No verifica la autenticidad del JWT ni sustituye
 * los mecanismos de autorización del servidor.
 *
 * No realiza solicitudes HTTP ni consultas
 * a fuentes de datos.
 *
 * @param request - Solicitud recibida por Next.js.
 * @returns Respuesta de navegación o redirección.
 */
export function proxy(request: NextRequest): NextResponse {
  const pathname = request.nextUrl.pathname;
  const { secureCookie } = getSessionConfig();
  const hasSessionCookie = Boolean(request.cookies.get(getSessionCookieName(secureCookie))?.value);
  const destination: string | null = resolveNavigationRedirect(pathname, hasSessionCookie);

  if (destination === null) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL(destination, request.url));
}

/**
 * Configuración de las rutas interceptadas.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Los patrones deben permanecer estáticos para
 * permitir su análisis durante la compilación
 * de Next.js.
 *
 * Las rutas de API, recursos estáticos y el
 * catálogo del Design System quedan excluidos.
 */
export const config = {
  matcher: ['/home/:path*', '/transactions/:path*'],
};
