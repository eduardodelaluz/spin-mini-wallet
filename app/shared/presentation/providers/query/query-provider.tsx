'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import type { ReactElement } from 'react';

import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';
import { createQueryClient } from './create-query-client';

/**
 * Proporciona acceso al cliente de estado remoto.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Conserva una instancia estable del QueryClient
 * durante el ciclo de vida del proveedor.
 *
 * No comparte una instancia global entre solicitudes
 * independientes del servidor.
 *
 * @param props - Contenido descendiente del proveedor.
 * @returns Proveedor de consultas y mutaciones.
 */
export function QueryProvider({ children }: LayoutProps): ReactElement {
  const [queryClient] = useState(createQueryClient);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
