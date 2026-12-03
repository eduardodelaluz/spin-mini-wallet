import type { ReactElement } from 'react';

import { Wallet } from 'lucide-react';
import { Card } from '@shared/presentation/design-system/components/card/card';
import { formatCurrency } from '@shared/presentation/formatters/format-currency';
import type { BalanceCardProps } from './balance-card-props.interface';

/**
 * Presenta el saldo disponible de la Wallet.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Reutiliza los tokens visuales y el formateador
 * monetario del Design System.
 *
 * @param props - Información monetaria.
 * @returns Tarjeta de saldo disponible.
 */
export function BalanceCard({ wallet }: BalanceCardProps): ReactElement {
  return (
    <Card className="space-y-4 border-transparent bg-primary text-primary-foreground">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium">Saldo disponible</h2>

        <Wallet size={24} aria-hidden="true" />
      </div>

      <p className="break-all text-3xl font-bold tabular-nums sm:text-4xl">
        {formatCurrency(wallet.balanceInCents, wallet.currency)}
      </p>

      <p className="text-sm">Pesos mexicanos · {wallet.currency}</p>
    </Card>
  );
}
