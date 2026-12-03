import type { Currency } from '@shared/domain/types/currency.type';

/**
 * Representa el resumen monetario de una Wallet.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Expone exclusivamente información necesaria
 * para presentar el saldo disponible.
 */
export interface WalletSummary {
  /**
   * Saldo disponible expresado en centavos.
   *
   * @remarks
   * Tipo: `number`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly balanceInCents: number;

  /**
   * Moneda asociada al saldo.
   *
   * @remarks
   * Tipo: `Currency`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly currency: Currency;
}
