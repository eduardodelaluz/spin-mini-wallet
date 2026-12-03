import type { ReactElement } from 'react';

import { cn } from '@shared/presentation/design-system/utilities/cn';
import type { SkeletonProps } from './skeleton-props.interface';

/**
 * Representa visualmente contenido aún no disponible.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Es decorativo. El contenedor responsable de la carga
 * debe comunicar el estado a las tecnologías asistivas.
 *
 * @param props - Configuración visual.
 * @returns Marcador visual de carga.
 */
export function Skeleton({ className }: SkeletonProps): ReactElement {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-control bg-disabled',
        'motion-reduce:animate-none',
        className
      )}
    />
  );
}
