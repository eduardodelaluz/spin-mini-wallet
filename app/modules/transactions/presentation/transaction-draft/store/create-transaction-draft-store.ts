import { createStore } from 'zustand/vanilla';

import type { TransactionDraft } from '../contracts/transaction-draft.interface';
import type { TransactionDraftStore } from '../types/transaction-draft-store.type';
import type { TransactionDraftStoreApi } from '../types/transaction-draft-store-api.type';
import type { TransactionDraftStoreOptions } from '../contracts/transaction-draft-store-options.interface';
import { INITIAL_TRANSACTION_DRAFT_STATE } from '../contracts/initial-transaction-draft-state.constant';
import { TransactionDraftError } from '../errors/transaction-draft.error';
import { assertDraftEditable } from '../utilities/assert-draft-editable';
import { isSameTransactionDraft } from '../utilities/is-same-transaction-draft';
import { validateTransactionDraftInput } from '../utilities/validate-transaction-draft-input';
import type { SaveTransactionDraftInput } from '../contracts/save-transaction-draft-input.interface';

/**
 * Construye una instancia independiente del store
 * encargado de administrar borradores de transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * No realiza solicitudes HTTP.
 *
 * No utiliza almacenamiento persistente.
 *
 * Conserva la clave de idempotencia mientras
 * los datos del intento lógico no cambien.
 *
 * @param options - Dependencias del store.
 * @returns Instancia independiente de Zustand.
 */
export function createTransactionDraftStore(
  options: TransactionDraftStoreOptions
): TransactionDraftStoreApi {
  return createStore<TransactionDraftStore>()((set, get) => ({
    ...INITIAL_TRANSACTION_DRAFT_STATE,
    isLeaving: false,
    confirmedTransactionId: null,

    saveDraft(input: SaveTransactionDraftInput): TransactionDraft {
      const current: TransactionDraftStore = get();

      assertDraftEditable(current.status);
      validateTransactionDraftInput(input);

      const normalizedInput = {
        amountInCents: input.amountInCents,
        recipientId: input.recipientId.trim(),
      };

      if (current.draft !== null && isSameTransactionDraft(current.draft, normalizedInput)) {
        return current.draft;
      }

      const draft: TransactionDraft = Object.freeze({
        ...normalizedInput,
        idempotencyKey: options.generateIdempotencyKey(),
      });

      set({
        status: 'draft',
        draft,
        confirmedTransactionId: null,
      });

      return draft;
    },

    beginSubmission(): TransactionDraft {
      const current: TransactionDraftStore = get();

      if (current.status !== 'draft' || current.isLeaving) {
        throw new TransactionDraftError('No existe un borrador disponible para confirmar.');
      }

      set({
        status: 'submitting',
        draft: current.draft,
      });

      return current.draft;
    },

    markUncertain(): void {
      const current: TransactionDraftStore = get();

      if (current.status !== 'submitting') {
        throw new TransactionDraftError('No existe una operación pendiente.');
      }

      set({
        status: 'uncertain',
        draft: current.draft,
      });
    },

    markRejected(): void {
      const current: TransactionDraftStore = get();

      if (current.status !== 'submitting' && current.status !== 'uncertain') {
        throw new TransactionDraftError('No existe una operación que pueda rechazarse.');
      }

      set({
        status: 'draft',
        draft: current.draft,
      });
    },

    completeSubmission(transactionId?: string): void {
      const current: TransactionDraftStore = get();

      if (current.status !== 'submitting' && current.status !== 'uncertain') {
        throw new TransactionDraftError('No existe una operación que pueda completarse.');
      }

      set({ ...INITIAL_TRANSACTION_DRAFT_STATE, confirmedTransactionId: transactionId ?? null });
    },

    clearDraft(): void {
      assertDraftEditable(get().status);

      set(INITIAL_TRANSACTION_DRAFT_STATE);
    },
  }));
}
