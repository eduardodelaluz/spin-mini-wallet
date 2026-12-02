import type { ConfirmTransactionInput } from '../confirm-transaction/contracts/confirm-transaction-input.interface';
import type { TransactionReceipt } from '../confirm-transaction/contracts/transaction-receipt.interface';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { Result } from '@shared/domain/result/result.type';

/**
 * Define la capacidad de ejecutar una transferencia
 * de manera consistente e idempotente.
 *
 * @remarks
 * La implementación debe garantizar que el cargo,
 * la transacción y el resultado de idempotencia
 * se persistan de manera atómica.
 */
export interface TransferExecutionPort {
  /**
   * Ejecuta una transferencia financiera.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * Debe comprobar el saldo actualizado, verificar
   * al propietario y recuperar el resultado original
   * cuando se repita una solicitud equivalente.
   *
   * @param input - Información de la transferencia.
   *
   * @returns Comprobante confirmado o error esperado.
   */
  execute(input: ConfirmTransactionInput): Promise<Result<TransactionReceipt, OperationError>>;
}
