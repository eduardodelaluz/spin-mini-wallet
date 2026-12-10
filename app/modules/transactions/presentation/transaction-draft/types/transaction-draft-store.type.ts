import type { TransactionDraftState } from '../contracts/transaction-draft-state.interface';
import type { TransactionDraftActions } from '../contracts/transaction-draft-actions.interface';

/**
 * Representa la composición del estado
 * y las operaciones del store.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export type TransactionDraftStore = TransactionDraftState &
  TransactionDraftActions & {
    /**
     * Indica que una cancelación ha iniciado la salida del flujo.
     * @remarks
     * Tipo: `boolean`.
     * Acceso: público por contrato.
     * Mutabilidad: solo lectura; se actualiza mediante el store durante la navegación.
     */
    readonly isLeaving: boolean;

    /**
     * Comprobante confirmado en el flujo actual.
     *
     * @remarks
     * Tipo: `string | null`. Acceso: público por contrato. Mutabilidad: solo lectura; se actualiza mediante el store.
     */
    readonly confirmedTransactionId: string | null;
  };
