import type { HealthResponse } from '@shared/infrastructure/http/contracts/health-response.interface';

/**
 * Atiende solicitudes HTTP GET de verificación.
 *
 * @remarks
 * Este endpoint únicamente comprueba que el proceso
 * de Next.js puede responder solicitudes HTTP.
 *
 * No expone versiones de dependencias, variables
 * de entorno ni información privada del servidor.
 *
 * @returns Respuesta HTTP 200 con el estado operativo.
 */
export function GET(): Response {
  const response: HealthResponse = {
    status: 'ok',
  };

  return Response.json(response, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
