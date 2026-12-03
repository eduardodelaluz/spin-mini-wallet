import { ApplicationError } from '@shared/application/errors/application.error';
import { DomainError } from '@shared/domain/errors/domain.error';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { TransactionOutcome } from '../../application/confirm-transaction/types/transaction-outcome.type';

/**
 * Convierte un escenario simulado en un
 * error reconocido por la aplicación.
 *
 * @param outcome - Resultado de la simulación.
 * @returns Error correspondiente o null
 * cuando el escenario es exitoso.
 */
export function resolveOutcomeError(outcome: TransactionOutcome): OperationError | null {
  switch (outcome) {
    case 'success':
      return null;

    case 'network-error':
      return new ApplicationError('NETWORK_ERROR', 'No fue posible establecer comunicación.', true);

    case 'insufficient-funds':
      return new DomainError('INSUFFICIENT_FUNDS', 'No cuentas con saldo suficiente.');

    case 'timeout':
      return new ApplicationError('TIMEOUT', 'La operación excedió el tiempo de espera.', true);

    case 'unknown-error':
      return new ApplicationError('UNKNOWN_ERROR', 'No fue posible completar la transferencia.');
  }
}
