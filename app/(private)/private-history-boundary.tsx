'use client';

import { useLayoutEffect, useRef, type ReactElement } from 'react';
import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';

/**
 * Oculta el documento privado si se conserva para una restauración de historial.
 * @remarks
 * Acceso: público mediante exportación del módulo.
 * La recarga vuelve a ejecutar la verificación de sesión del servidor.
 * @param props - Contenido privado presentado por el layout.
 * @returns Contenedor de la navegación privada.
 */
export function PrivateHistoryBoundary({ children }: LayoutProps): ReactElement {
  const content = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = content.current;
    if (element === null) return;

    /**
     * Oculta la vista antes de que el navegador conserve el documento.
     * @param event - Evento de salida del historial.
     * @returns Sin valor de retorno.
     */
    function hideCachedPage(event: PageTransitionEvent): void {
      if (event.persisted) content.current?.setAttribute('hidden', '');
    }

    /**
     * Revalida la sesión mediante una petición de documento completa.
     * @param event - Evento de restauración del historial.
     * @returns Sin valor de retorno.
     */
    function reloadCachedPage(event: PageTransitionEvent): void {
      if (event.persisted) {
        content.current?.setAttribute('hidden', '');
        window.location.reload();
      }
    }

    window.addEventListener('pagehide', hideCachedPage);
    window.addEventListener('pageshow', reloadCachedPage);

    return (): void => {
      window.removeEventListener('pagehide', hideCachedPage);
      window.removeEventListener('pageshow', reloadCachedPage);
    };
  }, []);

  return (
    <div ref={content} className="min-h-dvh bg-background">
      {children}
    </div>
  );
}
