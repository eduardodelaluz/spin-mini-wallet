import type { ReactElement } from 'react';
import Link from 'next/link';
import { Wallet } from 'lucide-react';

import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { PrivateHistoryBoundary } from './private-history-boundary';
import { LogoutControl } from '@composition/authentication/logout-control';
import type { LayoutProps } from '@shared/presentation/contracts/layout-props.interface';

/**
 * Organiza la estructura visual del área privada.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Proporciona navegación y acceso al cierre
 * de sesión.
 *
 * La autorización efectiva permanece en las
 * páginas y casos de uso correspondientes.
 *
 * @param props - Contenido de la ruta activa.
 * @returns Estructura visual del área privada.
 */
export default function PrivateLayout({ children }: LayoutProps): ReactElement {
  return (
    <PrivateHistoryBoundary>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href={APPLICATION_ROUTES.home}
            className="flex items-center gap-3 font-semibold text-foreground"
          >
            <span className="rounded-control bg-primary p-2 text-primary-foreground">
              <Wallet size={22} aria-hidden="true" />
            </span>
            Mini Wallet
          </Link>

          <LogoutControl />
        </div>
      </header>

      {children}
    </PrivateHistoryBoundary>
  );
}
