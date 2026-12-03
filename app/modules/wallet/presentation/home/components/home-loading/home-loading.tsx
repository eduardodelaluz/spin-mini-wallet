import type { ReactElement } from 'react';

import { Card } from '@shared/presentation/design-system/components/card/card';
import { Skeleton } from '@shared/presentation/design-system/components/skeleton/skeleton';
import { PageContainer } from '@shared/presentation/design-system/layouts/page-container/page-container';

/**
 * Presenta el estado de carga inicial de Home.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Reserva espacio para los elementos principales
 * y reduce desplazamientos visuales durante
 * la recuperación de información.
 *
 * @returns Indicador accesible de carga.
 */
export function HomeLoading(): ReactElement {
  return (
    <PageContainer className="space-y-6">
      <div role="status" aria-busy="true" className="space-y-6">
        <span className="sr-only">Cargando información de tu Wallet...</span>

        <Skeleton className="h-8 w-2/3" />

        <Card className="space-y-4">
          <Skeleton className="h-5 w-1/3" />

          <Skeleton className="h-12 w-2/3" />

          <Skeleton className="h-4 w-1/2" />
        </Card>

        <Card className="space-y-4">
          <Skeleton className="h-6 w-1/2" />

          <Skeleton className="h-16 w-full" />

          <Skeleton className="h-16 w-full" />

          <Skeleton className="h-16 w-full" />
        </Card>
      </div>
    </PageContainer>
  );
}
