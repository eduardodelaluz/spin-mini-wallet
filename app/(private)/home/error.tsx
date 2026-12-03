'use client';

import type { ReactElement } from 'react';

import { Alert } from '@shared/presentation/design-system/components/alert/alert';
import { Button } from '@shared/presentation/design-system/components/button/button';
import { PageContainer } from '@shared/presentation/design-system/layouts/page-container/page-container';
import type { RouteErrorProps } from '@shared/presentation/contracts/route-error-props.interface';

/**
 * Presenta un error inesperado de la ruta Home.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * No expone mensajes técnicos, stack traces
 * ni detalles internos de infraestructura.
 *
 * @param props - Información del Error Boundary.
 * @returns Interfaz de recuperación.
 */
export default function HomeError({ reset }: RouteErrorProps): ReactElement {
  return (
    <PageContainer>
      <Alert
        variant="danger"
        title="No fue posible cargar tu Wallet"
        action={
          <Button variant="outline" onClick={reset}>
            Reintentar
          </Button>
        }
      >
        Ocurrió un problema inesperado. Intenta nuevamente.
      </Alert>
    </PageContainer>
  );
}
