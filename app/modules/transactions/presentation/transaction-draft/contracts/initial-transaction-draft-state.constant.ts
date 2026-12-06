import type { EmptyTransactionDraftState } from '../contracts/transaction-draft-state.interface';

/**
 * Define el estado inicial del borrador de transferencia.
 *
 * @remarks
 * Tipo: `EmptyTransactionDraftState`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura.
 *
 * Representa un flujo de transferencia en el que
 * todavía no existe un borrador.
 *
 * Se utiliza durante la inicialización del store
 * y para restablecer su estado después de cancelar
 * o completar una transferencia.
 *
 * Object.freeze impide modificaciones accidentales
 * de las propiedades durante la ejecución.
 */
export const INITIAL_TRANSACTION_DRAFT_STATE: EmptyTransactionDraftState = Object.freeze({
  status: 'empty',
  draft: null,
});
