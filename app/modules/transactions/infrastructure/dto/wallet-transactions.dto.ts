import type { TransactionDto } from './transaction.dto';

/**
 * Representa la proyección de movimientos
 * almacenados dentro de una cartera.
 */
export interface WalletTransactionsDto {
  /**
   * Identificador de la cartera.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly id: string;

  /**
   * Movimientos asociados con la cartera.
   *
   * @remarks
   * - Tipo: `ReadonlyArray<TransactionDto>`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly transactions: ReadonlyArray<TransactionDto>;
}
