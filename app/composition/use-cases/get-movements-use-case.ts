import 'server-only';

import { getRecentTransactionsUseCase } from '@composition/use-cases/get-recent-transactions-use-case';
import type { GetRecentTransactionsInput } from '@modules/transactions/application/get-recent-transactions/contracts/get-recent-transactions-input.interface';
import type { Transaction } from '@modules/transactions/domain/entities/transaction.entity';
import type { UseCase } from '@shared/application/contracts/use-case.interface';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { Result } from '@shared/domain/result/result.type';

/**
 * Construye el caso de uso encargado de consultar
 * los movimientos recientes de una cartera.
 *
 * @remarks
 * - Acceso: público mediante exportación del módulo.
 *
 * Reutiliza el caso de uso de transacciones recientes
 * para evitar duplicar la resolución de la cartera,
 * la validación del límite y la consulta de movimientos.
 *
 * @returns Caso de uso configurado para consultar movimientos.
 */
export function getMovementsUseCase(): UseCase<
  GetRecentTransactionsInput,
  Result<ReadonlyArray<Transaction>, OperationError>
> {
  return getRecentTransactionsUseCase();
}
