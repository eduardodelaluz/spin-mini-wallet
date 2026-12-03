import type { ReactElement } from 'react';

import { Spinner } from '@shared/presentation/design-system/components/spinner/spinner';
import type { LoadingStateProps } from './loading-state-props.interface';

/**
 * Representa una operación en progreso.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * El indicador gráfico es decorativo porque el
 * contenedor comunica el estado mediante role status.
 *
 * @param props - Configuración del estado de carga.
 * @returns Indicador de carga accesible.
 */
export function LoadingState({
  message = 'Cargando información...',
}: LoadingStateProps): ReactElement {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-10">
      <Spinner decorative size="lg" className="text-primary" />
      <p className="text-sm text-muted">{message}</p>
    </div>
  );
}
