import type { ReactElement } from 'react';

import { HomeLoading } from '@modules/wallet/presentation/home/components/home-loading/home-loading';

/**
 * Define la interfaz de carga de la ruta Home.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Next.js utiliza este componente como fallback
 * durante el renderizado asíncrono del segmento.
 *
 * @returns Estado de carga de Home.
 */
export default function Loading(): ReactElement {
  return <HomeLoading />;
}
