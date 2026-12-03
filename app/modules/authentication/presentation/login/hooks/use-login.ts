'use client';

import { useMutation } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';

import type { LoginAction } from '../contracts/login-action.type';
import type { LoginFormValues } from '../contracts/login-form-values.interface';

/**
 * Administra el ciclo de vida de una solicitud
 * de autenticación.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Delega la comunicación HTTP a la acción recibida.
 *
 * No almacena tokens, no administra cookies y
 * no implementa reglas de negocio.
 *
 * Los reintentos automáticos se deshabilitan
 * para evitar solicitudes repetidas de autenticación.
 *
 * @param action - Acción encargada de iniciar sesión.
 * @returns Estado y operaciones de la mutación.
 */
export function useLogin(action: LoginAction): UseMutationResult<void, Error, LoginFormValues> {
  return useMutation<void, Error, LoginFormValues>({
    mutationFn: (values) => action(values),
    retry: false,
  });
}
