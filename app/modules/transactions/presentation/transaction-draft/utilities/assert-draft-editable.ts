import type { TransactionDraftStatus } from '../types/transaction-draft-status.type';
import { TransactionDraftError } from '../errors/transaction-draft.error';

/**
 * Verifica que el estado actual permita modificar
 * o descartar un borrador.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Las operaciones pendientes o inciertas
 * no pueden modificarse.
 *
 * @param status - Estado actual del borrador.
 * @throws TransactionDraftError Cuando la edición está bloqueada.
 */
export function assertDraftEditable(status: TransactionDraftStatus): void {
  if (status === 'submitting' || status === 'uncertain') {
    throw new TransactionDraftError(
      'No se puede modificar una transferencia pendiente de resolución.'
    );
  }
}
