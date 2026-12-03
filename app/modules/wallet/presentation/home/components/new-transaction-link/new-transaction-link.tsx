import type { ReactElement } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { BUTTON_VARIANTS } from '@shared/presentation/design-system/components/button/button-variants.constant';

/**
 * Presenta el enlace para iniciar una transacción.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Reutiliza las variantes visuales del botón
 * sin anidar elementos interactivos.
 *
 * @returns Enlace de navegación hacia transacciones.
 */
export function NewTransactionLink(): ReactElement {
  return (
    <Link
      href={APPLICATION_ROUTES.newTransaction}
      className={BUTTON_VARIANTS({
        variant: 'primary',
        size: 'lg',
        fullWidth: true,
      })}
    >
      <ArrowUpRight size={20} aria-hidden="true" />
      Nueva transacción
    </Link>
  );
}
