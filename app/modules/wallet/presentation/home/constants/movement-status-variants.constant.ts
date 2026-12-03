import type { TransactionStatus } from '@modules/transactions/domain/types/transaction-status.type';

import type { FeedbackVariant } from '@shared/presentation/design-system/contracts/feedback-variant.type';

/**
 * Relaciona los estados financieros con las
 * variantes semánticas del Design System.
 *
 * @remarks
 * Tipo: `Readonly<Record<TransactionStatus, FeedbackVariant>>`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura.
 */
export const MOVEMENT_STATUS_VARIANTS: Readonly<Record<TransactionStatus, FeedbackVariant>> =
  Object.freeze({
    pending: 'warning',
    confirmed: 'success',
    rejected: 'danger',
  });
