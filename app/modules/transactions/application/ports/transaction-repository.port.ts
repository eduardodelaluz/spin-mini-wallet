import type { Transaction } from '../../domain/entities/transaction.entity';
import type { TransactionReceipt } from '../confirm-transaction/contracts/transaction-receipt.interface';

/**
 * Define las operaciones de consulta de movimientos
 * financieros.
 */
export interface TransactionRepository {
  /**
   * Consulta los movimientos recientes de una cartera.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * La implementación debe limitar los resultados
   * y ordenarlos del más reciente al más antiguo.
   *
   * @param walletId - Identificador de la cartera.
   * @param limit - Cantidad máxima de resultados.
   *
   * @returns Colección de transacciones de solo lectura.
   */
  findRecent(walletId: string, limit: number): Promise<ReadonlyArray<Transaction>>;

  /**
   * Consulta una transacción específica.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @param id - Identificador de la transacción.
   * @param walletId - Cartera propietaria.
   *
   * @returns Transacción encontrada o null.
   */
  findByIdAndWalletId(id: string, walletId: string): Promise<Transaction | null>;

  /**
   * Recupera el comprobante de una transacción confirmada
   * perteneciente a una cartera específica.
   *
   * @remarks
   * - Acceso: público por contrato.
   *
   * La implementación debe verificar que la transacción
   * pertenezca a la cartera indicada y que su estado
   * corresponda a una operación confirmada.
   *
   * @param id - Identificador de la transacción.
   * @param walletId - Identificador de la cartera autorizada.
   * @returns Comprobante encontrado o `null`.
   */
  findReceiptByIdAndWalletId(id: string, walletId: string): Promise<TransactionReceipt | null>;
}
