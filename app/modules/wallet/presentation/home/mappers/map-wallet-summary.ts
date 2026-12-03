import type { Wallet } from '@modules/wallet/domain/entities/wallet.entity';

import type { WalletSummary } from '../contracts/wallet-summary.interface';

/**
 * Transforma una Wallet del dominio en un modelo
 * de presentación.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Conserva la precisión monetaria mediante
 * cantidades expresadas en centavos.
 *
 * No modifica la entidad original.
 *
 * @param wallet - Wallet recuperada del dominio.
 * @returns Resumen monetario serializable.
 */
export function mapWalletSummary(wallet: Wallet): WalletSummary {
  return {
    balanceInCents: wallet.balance.cents,
    currency: wallet.balance.currency,
  };
}
