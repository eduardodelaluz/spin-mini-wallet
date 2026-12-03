import type { ReactElement } from 'react';
import { ArrowUpRight } from 'lucide-react';

import { Badge } from '@shared/presentation/design-system/components/badge/badge';
import { formatCurrency } from '@shared/presentation/formatters/format-currency';
import { formatDate } from '@shared/presentation/formatters/format-date';
import { MOVEMENT_STATUS_LABELS } from '../../constants/movement-status-labels.constant';
import { MOVEMENT_STATUS_VARIANTS } from '../../constants/movement-status-variants.constant';
import type { MovementItemProps } from './movement-item-props.interface';

/**
 * Presenta un movimiento financiero individual.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Utiliza elementos semánticos y formateadores
 * reutilizables.
 *
 * No modifica el importe original de la transacción.
 *
 * @param props - Información del movimiento.
 * @returns Elemento de una lista de movimientos.
 */
export function MovementItem({ movement }: MovementItemProps): ReactElement {
  return (
    <li className="flex flex-wrap items-center gap-3 py-4">
      <div className="rounded-pill bg-primary-subtle p-3 text-primary">
        <ArrowUpRight size={20} aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <p className="break-words font-medium text-foreground">{movement.description}</p>

        <time dateTime={movement.createdAt} className="text-sm text-muted">
          {formatDate(movement.createdAt)}
        </time>
      </div>

      <div className="flex flex-col items-end gap-2">
        <p className="font-semibold tabular-nums">
          {formatCurrency(
            movement.status === 'confirmed' ? -movement.amountInCents : movement.amountInCents,
            movement.currency
          )}
        </p>

        <Badge variant={MOVEMENT_STATUS_VARIANTS[movement.status]}>
          {MOVEMENT_STATUS_LABELS[movement.status]}
        </Badge>
      </div>
    </li>
  );
}
