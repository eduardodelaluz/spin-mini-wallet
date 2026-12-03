import { HttpRequestError } from '../errors/http-request.error';

/**
 * Verifica que una solicitud provenga
 * del origen autorizado.
 *
 * @param request - Solicitud recibida.
 * @param expectedOrigin - Origen autorizado.
 * @returns No devuelve contenido.
 * @throws HttpRequestError si el origen no coincide.
 */
export function assertTrustedOrigin(request: Request, expectedOrigin: string): void {
  const origin: string | null = request.headers.get('origin');

  if (origin !== expectedOrigin) {
    throw new HttpRequestError('ORIGIN_NOT_ALLOWED');
  }
}
