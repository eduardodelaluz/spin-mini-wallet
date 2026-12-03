import { getBrowserHttpClient } from '@composition/http/get-browser-http-client';
import type { LoginFormValues } from '@modules/authentication/presentation/login/contracts/login-form-values.interface';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';

/**
 * Solicita al BFF el establecimiento de una sesión.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Utiliza el cliente HTTP existente y no administra
 * directamente cookies ni tokens.
 *
 * La respuesta no se utiliza para almacenar
 * credenciales en el navegador.
 *
 * @param values - Información de autenticación.
 * @returns Promesa que finaliza al completar la solicitud.
 */
export async function login(values: LoginFormValues): Promise<void> {
  const httpClient: HttpClient = getBrowserHttpClient();

  await httpClient.post<unknown, LoginFormValues>('/auth/login', values, {
    skipRetry: true,
  });
}
