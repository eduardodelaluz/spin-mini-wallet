import type { ReactElement } from 'react';

import { cn } from '@shared/presentation/design-system/utilities/cn';
import type { CardProps } from './card-props.interface';

/**
 * Superficie reutilizable para agrupar contenido.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * No establece una estructura interna obligatoria.
 * El consumidor determina su contenido semántico.
 *
 * @param props - Propiedades visuales y nativas.
 * @returns Superficie de contenido.
 */
export function Card({
  elevated = false,
  className,
  children,
  ...nativeProps
}: CardProps): ReactElement {
  return (
    <div
      {...nativeProps}
      className={cn(
        'rounded-card border border-border bg-surface p-4',
        'sm:p-6',
        elevated && 'shadow-card',
        className
      )}
    >
      {children}
    </div>
  );
}
