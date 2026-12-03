import { getBrowserHttpClient } from '@composition/http/get-browser-http-client';
import type { LogoutAction } from '@modules/authentication/presentation/logout/contracts/logout-action.type';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';

/**
 * Solicita al BFF la finalización de la sesión.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Reutiliza la infraestructura HTTP existente.
 *
 * La eliminación de la cookie corresponde
 * exclusivamente al servidor.
 *
 * No ejecuta reintentos automáticos.
 *
 * @returns Promesa que finaliza al cerrar la sesión.
 */
export const logout: LogoutAction = async (): Promise<void> => {
  const httpClient: HttpClient = getBrowserHttpClient();

  await httpClient.post<unknown, Record<string, never>>(
    '/auth/logout',
    {},
    {
      skipRetry: true,
    }
  );
};
