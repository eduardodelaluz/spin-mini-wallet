import { NextResponse } from 'next/server';

import type { ApiResponse } from '../contracts/api-response.interface';
import type { RequestContext } from '../contracts/request-context.interface';

/**
 * Construye una respuesta HTTP exitosa.
 *
 * @typeParam TData - Tipo del contenido.
 * @param data - Información que será enviada.
 * @param context - Contexto de la solicitud.
 * @param status - Código HTTP de éxito.
 * @returns Respuesta HTTP normalizada.
 */
export function createSuccessResponse<TData>(
  data: TData,
  context: RequestContext,
  status: 200 | 201 = 200
): NextResponse<ApiResponse<TData>> {
  const body: ApiResponse<TData> = {
    data,
    meta: {
      requestId: context.requestId,
    },
  };

  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Request-Id': context.requestId,
    },
  });
}
