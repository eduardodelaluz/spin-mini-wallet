import type { TransactionStatus } from '@modules/transactions/domain/types/transaction-status.type';

/**
 * Traduce los estados del dominio a textos visibles.
 *
 * @remarks
 * Tipo: `Readonly<Record<TransactionStatus, string>>`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura.
 */
export const MOVEMENT_STATUS_LABELS: Readonly<Record<TransactionStatus, string>> = Object.freeze({
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  rejected: 'Rechazada',
});
