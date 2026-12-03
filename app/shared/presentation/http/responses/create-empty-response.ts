import { NextResponse } from 'next/server';

import type { RequestContext } from '../contracts/request-context.interface';

/**
 * Construye una respuesta sin contenido.
 *
 * @param context - Contexto de la solicitud.
 * @returns Respuesta HTTP 204.
 */
export function createEmptyResponse(context: RequestContext): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Cache-Control': 'no-store',
      'X-Request-Id': context.requestId,
    },
  });
}
