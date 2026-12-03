import type { TransactionOutcome } from '../confirm-transaction/types/transaction-outcome.type';

/**
 * Define un proveedor de resultados
 * simulados de transferencias.
 */
export interface TransactionOutcomeProvider {
  /**
   * Determina el resultado de una operación.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @returns Escenario simulado.
   */
  resolve(): Promise<TransactionOutcome>;
}
