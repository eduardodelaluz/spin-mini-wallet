import { randomUUID } from 'node:crypto';

import type { RequestContext } from '../contracts/request-context.interface';

/**
 * Construye el contexto de una solicitud HTTP.
 *
 * @param request - Solicitud recibida.
 * @returns Contexto de seguimiento.
 */
export function createRequestContext(request: Request): RequestContext {
  return Object.freeze({
    requestId: randomUUID(),
    pathname: new URL(request.url).pathname,
  });
}
