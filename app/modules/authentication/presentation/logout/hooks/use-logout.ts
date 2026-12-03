'use client';

import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';

import type { LogoutAction } from '../contracts/logout-action.type';
import { replaceBrowserLocation } from '@shared/presentation/utilities/replace-browser-location';

/**
 * Administra el cierre de la sesión autenticada.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Cancela las consultas activas y elimina los datos
 * almacenados en caché después de finalizar la sesión.
 *
 * No administra directamente cookies ni tokens.
 *
 * Los reintentos automáticos se encuentran
 * deshabilitados.
 *
 * @param action - Acción encargada de cerrar la sesión.
 * @returns Estado y operaciones de cierre de sesión.
 */
export function useLogout(action: LogoutAction): UseMutationResult<void, Error, void> {
  const queryClient: QueryClient = useQueryClient();

  /**
   * Finaliza la sesión y limpia el estado remoto.
   *
   * @remarks
   * Acceso: privado al ámbito del hook.
   *
   * La limpieza ocurre únicamente después de que
   * el servidor confirma el cierre de sesión.
   *
   * @returns Promesa de finalización de la sesión.
   */
  async function executeLogout(): Promise<void> {
    await action();
    await queryClient.cancelQueries();

    queryClient.clear();

    replaceBrowserLocation('/login');
  }

  return useMutation<void, Error, void>({
    mutationFn: executeLogout,
    retry: false,
  });
}
