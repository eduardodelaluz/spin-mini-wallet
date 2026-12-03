import type { ReactElement } from 'react';
import { Inbox } from 'lucide-react';

import type { EmptyStateProps } from './empty-state-props.interface';

/**
 * Representa la ausencia de información disponible.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Permite proporcionar una acción sin acoplarse
 * a mecanismos de navegación o reglas de negocio.
 *
 * @param props - Configuración del estado vacío.
 * @returns Estado visual sin información.
 */
export function EmptyState({ title, description, icon, action }: EmptyStateProps): ReactElement {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
      <div aria-hidden="true" className="rounded-full bg-surface-muted p-4 text-muted">
        {icon ?? <Inbox className="size-8" />}
      </div>
      <p className="text-lg font-semibold">{title}</p>
      <p className="max-w-sm text-sm text-muted">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
