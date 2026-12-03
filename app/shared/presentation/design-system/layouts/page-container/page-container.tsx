import type { ReactElement } from 'react';

import { cn } from '@shared/presentation/design-system/utilities/cn';
import type { PageContainerProps } from './page-container-props.interface';

/**
 * Establece las dimensiones y espaciado de una página.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Debe utilizarse como región principal de contenido.
 * No debe anidarse dentro de otro elemento main.
 *
 * @param props - Propiedades del contenedor.
 * @returns Región principal responsive.
 */
export function PageContainer({
  children,
  className,
  ...nativeProps
}: PageContainerProps): ReactElement {
  return (
    <main
      {...nativeProps}
      className={cn('mx-auto w-full max-w-5xl', 'px-4 py-6 sm:px-6 lg:px-8', className)}
    >
      {children}
    </main>
  );
}
