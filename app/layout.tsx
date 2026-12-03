import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';
import { APPLICATION_CONFIG } from '@config/application.config';
import { QueryProvider } from '@shared/presentation/providers/query/query-provider';

import './globals.css';

/**
 * Metadatos generales de la aplicación.
 *
 * @remarks
 * - Tipo: `Metadata`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: referencia constante.
 *
 * Next.js utiliza esta información para generar
 * los elementos correspondientes del documento HTML.
 */
export const metadata: Metadata = {
  title: {
    default: APPLICATION_CONFIG.name,
    template: `%s | ${APPLICATION_CONFIG.name}`,
  },
  description: APPLICATION_CONFIG.description,
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Define la estructura HTML principal.
 *
 * @remarks
 * Es un Server Component que proporciona la
 * estructura compartida por todas las rutas.
 *
 * No requiere ejecución de JavaScript en el navegador
 * para construir su estructura principal.
 *
 * @param props - Propiedades del tipo `LayoutProps`.
 *
 * @returns Elemento React con la estructura HTML.
 */
export default function RootLayout({ children }: LayoutProps): ReactElement {
  return (
    <html lang={APPLICATION_CONFIG.locale}>
      <body className="font-playfair antialiased">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
