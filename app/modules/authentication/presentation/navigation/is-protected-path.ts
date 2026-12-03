import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';

/**
 * Identifica si una ruta requiere una sesión.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * La comparación considera la ruta exacta y sus
 * segmentos descendientes.
 *
 * Evita coincidencias incorrectas entre rutas
 * que solamente comparten un prefijo textual.
 *
 * @param pathname - Ruta solicitada por el usuario.
 * @returns Verdadero cuando la ruta es privada.
 */
export function isProtectedPath(pathname: string): boolean {
  const protectedPaths: readonly string[] = [
    APPLICATION_ROUTES.home,
    APPLICATION_ROUTES.transactions,
  ];

  return protectedPaths.some(
    (path: string): boolean => pathname === path || pathname.startsWith(`${path}/`)
  );
}
