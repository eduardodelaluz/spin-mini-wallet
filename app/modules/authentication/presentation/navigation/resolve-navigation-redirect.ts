import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';

import { isProtectedPath } from './is-protected-path';

/**
 * Determina si una solicitud requiere una
 * redirección preliminar.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * La presencia de una cookie no demuestra que
 * la sesión sea válida.
 *
 * La validación efectiva corresponde al servidor.
 *
 * No redirige usuarios desde login hacia Home
 * basándose únicamente en la existencia de cookies.
 *
 * @param pathname - Ruta solicitada.
 * @param hasSessionCookie - Indica si existe la cookie.
 * @returns Ruta de destino o null para continuar.
 */
export function resolveNavigationRedirect(
  pathname: string,
  hasSessionCookie: boolean
): string | null {
  if (hasSessionCookie) {
    return null;
  }

  if (isProtectedPath(pathname)) {
    return APPLICATION_ROUTES.login;
  }

  return null;
}
