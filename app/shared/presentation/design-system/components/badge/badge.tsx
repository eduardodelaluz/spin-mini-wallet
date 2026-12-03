import type { ReactElement } from 'react';

import { cn } from '@shared/presentation/design-system/utilities/cn';
import type { BadgeProps } from './badge-props.interface';
import { BADGE_VARIANTS } from './badge-variants.constant';

/**
 * Representa un estado mediante una etiqueta visual.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * El contenido debe describir el estado para evitar
 * depender exclusivamente de la percepción del color.
 *
 * @param props - Configuración de la etiqueta.
 * @returns Etiqueta semántica.
 */
export function Badge({
  variant = 'info',
  className,
  children,
  ...nativeProps
}: BadgeProps): ReactElement {
  return (
    <span {...nativeProps} className={cn(BADGE_VARIANTS({ variant }), className)}>
      {children}
    </span>
  );
}
