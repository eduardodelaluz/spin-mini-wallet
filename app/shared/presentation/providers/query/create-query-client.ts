import { QueryClient } from '@tanstack/react-query';

/**
 * Construye un cliente para administrar el estado remoto.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Centraliza la configuración de consultas y mutaciones.
 *
 * Los reintentos automáticos se encuentran deshabilitados
 * porque la infraestructura HTTP existente administra
 * sus propias políticas de recuperación.
 *
 * Esto evita multiplicar los intentos de comunicación
 * entre TanStack Query y el cliente Axios.
 *
 * @returns Cliente de consultas configurado.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 300_000,
        retry: false,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
}
