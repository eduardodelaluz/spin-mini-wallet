import type { WalletSummary } from '../../contracts/wallet-summary.interface';

/**
 * Define las propiedades de la tarjeta de saldo.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export interface BalanceCardProps {
  /**
   * Resumen monetario de la Wallet.
   *
   * @remarks
   * Tipo: `WalletSummary`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly wallet: WalletSummary;
}
