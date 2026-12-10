import { HttpRequestError } from '../errors/http-request.error';

/**
 * Comprueba que la petición corresponda a la sesión que abrió el flujo.
 *
 * @param request - Petición autenticada.
 * @param sessionId - Identificador de la sesión obtenida de la cookie.
 * @returns Sin valor de retorno.
 * @throws HttpRequestError si el contexto falta o cambió.
 */
export function assertSessionContext(request: Request, sessionId: string): void {
  if (request.headers.get('X-Session-Context') !== sessionId) {
    throw new HttpRequestError('UNAUTHORIZED');
  }
}
