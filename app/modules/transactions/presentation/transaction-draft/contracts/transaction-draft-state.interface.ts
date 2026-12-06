import type { TransactionDraft } from './transaction-draft.interface';

/**
 * Representa los datos del store cuando
 * no existe un borrador.
 */
export interface EmptyTransactionDraftState {
  /**
   * Estado actual del flujo.
   *
   * @remarks
   * Tipo: `'empty'`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly status: 'empty';

  /**
   * Ausencia de información de transferencia.
   *
   * @remarks
   * Tipo: `null`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly draft: null;
}

/**
 * Representa los datos del store cuando
 * existe un borrador.
 */
export interface ActiveTransactionDraftState {
  /**
   * Estado actual del borrador.
   *
   * @remarks
   * Tipo: `'draft' | 'submitting' | 'uncertain'`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly status: 'draft' | 'submitting' | 'uncertain';

  /**
   * Información de la transferencia pendiente.
   *
   * @remarks
   * Tipo: `TransactionDraft`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly draft: TransactionDraft;
}

/**
 * Representa las combinaciones válidas
 * del estado del borrador.
 */
export type TransactionDraftState = EmptyTransactionDraftState | ActiveTransactionDraftState;
