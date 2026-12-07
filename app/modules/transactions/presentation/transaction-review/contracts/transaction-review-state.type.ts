import type { TransactionReviewSummary } from './transaction-review-summary.interface';
import type { TransactionReviewStatus } from './transaction-review-status.type';

/** Unión discriminada que concede acceso al resumen únicamente cuando es válido. */
export type TransactionReviewState =
  | {
      /**
       * Identifica un resumen disponible.
       * @remarks
       * Tipo: `'ready'`. Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly status: 'ready';
      /**
       * Datos derivados y validados de la transferencia.
       * @remarks
       * Tipo: `TransactionReviewSummary`. Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly summary: TransactionReviewSummary;
    }
  | {
      /**
       * Identifica datos incompatibles con la revisión.
       * @remarks
       * Tipo: `'invalid'`. Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly status: 'invalid';
      /**
       * Explica el problema al usuario.
       * @remarks
       * Tipo: `string`. Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly message: string;
    }
  | {
      /**
       * Identifica una revisión sin resumen, por el estado del borrador o de los contactos.
       * @remarks
       * Tipo: `Exclude<TransactionReviewStatus, 'ready' | 'invalid'>`.
       * Acceso: público por contrato. Mutabilidad: solo lectura.
       */
      readonly status: Exclude<TransactionReviewStatus, 'ready' | 'invalid'>;
    };
