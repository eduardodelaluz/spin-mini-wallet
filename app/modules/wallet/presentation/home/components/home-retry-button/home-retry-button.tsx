'use client';

import { useTransition } from 'react';
import type { ReactElement } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw } from 'lucide-react';
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

import { Button } from '@shared/presentation/design-system/components/button/button';

/**
 * Permite recuperar nuevamente los datos de Home.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Solicita un nuevo renderizado de los componentes
 * del servidor mediante Next.js.
 *
 * Conserva la navegación actual y evita ejecutar
 * directamente los casos de uso desde el navegador.
 *
 * @returns Control de recuperación de información.
 */
export function HomeRetryButton(): ReactElement {
  const router: AppRouterInstance = useRouter();
  const [isPending, startTransition] = useTransition();

  /**
   * Solicita la actualización de los datos.
   *
   * @remarks
   * Acceso: privado al ámbito del componente.
   */
  function handleRetry(): void {
    startTransition((): void => {
      router.refresh();
    });
  }

  return (
    <Button
      variant="outline"
      loading={isPending}
      loadingLabel="Actualizando..."
      startIcon={<RefreshCw size={16} />}
      onClick={handleRetry}
    >
      Reintentar
    </Button>
  );
}
