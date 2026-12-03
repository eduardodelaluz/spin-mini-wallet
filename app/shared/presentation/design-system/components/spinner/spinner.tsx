import type { ReactElement } from 'react';
import { LoaderCircle } from 'lucide-react';

import { cn } from '@shared/presentation/design-system/utilities/cn';
import type { SpinnerProps } from './spinner-props.interface';
import { SPINNER_VARIANTS } from './spinner-variants.constant';

/**
 * Representa visualmente una operación en progreso.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Puede utilizarse como indicador independiente o
 * como elemento decorativo dentro de otro componente.
 *
 * @param props - Configuración del indicador.
 * @returns Indicador visual de carga.
 */
export function Spinner({
  size = 'md',
  label = 'Cargando',
  decorative = false,
  className,
}: SpinnerProps): ReactElement {
  const icon: ReactElement = (
    <LoaderCircle aria-hidden="true" className={cn(SPINNER_VARIANTS({ size }), className)} />
  );

  if (decorative) {
    return icon;
  }

  return (
    <span role="status" className="inline-flex items-center">
      {icon}
      <span className="sr-only">{label}</span>
    </span>
  );
}
