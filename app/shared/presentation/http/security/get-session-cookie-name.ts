/**
 * Determina el nombre de la cookie de sesión.
 *
 * @param secure - Indica si requiere HTTPS.
 * @returns Nombre de la cookie.
 */
export function getSessionCookieName(secure: boolean): string {
  return secure ? '__Host-spin_session' : 'spin_session';
}
