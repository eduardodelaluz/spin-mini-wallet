import type { ReactElement } from 'react';

import { LoadingState } from '@shared/presentation/design-system/components/loading-state/loading-state';

/**
 * Muestra el estado de carga de la ruta de revisión de transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 * Next.js usa este componente mientras se valida la sesión y se consulta el saldo.
 *
 * @returns Indicador de carga accesible.
 */
export default function Loading(): ReactElement {
  return <LoadingState message="Cargando revisión de transferencia…" />;
}
