import type { ReactElement } from 'react';

import { Card } from '@shared/presentation/design-system/components/card/card';
import { EmptyState } from '@shared/presentation/design-system/components/empty-state/empty-state';
import { MovementItem } from '../movement-item/movement-item';
import type { MovementListProps } from './movement-list-props.interface';
import type { MovementViewModel } from '@modules/wallet/presentation/home/contracts/movement-view-model.interface';

/**
 * Presenta los movimientos recientes de una Wallet.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Conserva el orden recibido desde el caso de uso.
 *
 * Presenta un estado vacío cuando no existen
 * movimientos disponibles.
 *
 * @param props - Movimientos recuperados.
 * @returns Lista de movimientos recientes.
 */
export function MovementList({ movements }: MovementListProps): ReactElement {
  return (
    <Card className="space-y-4">
      <h2 className="text-lg font-semibold">Movimientos recientes</h2>

      {movements.length === 0 ? (
        <EmptyState title="Sin movimientos" description="Tus transacciones aparecerán aquí." />
      ) : (
        <ul aria-label="Movimientos recientes" className="divide-y divide-border">
          {movements.map((movement: MovementViewModel): ReactElement => (
            <MovementItem key={movement.id} movement={movement} />
          ))}
        </ul>
      )}
    </Card>
  );
}
