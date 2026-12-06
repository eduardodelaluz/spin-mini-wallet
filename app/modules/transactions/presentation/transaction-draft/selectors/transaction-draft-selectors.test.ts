import { describe, expect, it } from 'vitest';

import { createTransactionDraftStore } from '../store/create-transaction-draft-store';
import { selectTransactionDraft } from './select-transaction-draft';
import { selectTransactionDraftStatus } from './select-transaction-draft-status';
import { selectCanReviewTransaction } from './select-can-review-transaction';
import type { TransactionDraftStoreApi } from '../types/transaction-draft-store-api.type';
import type { TransactionDraft } from '../contracts/transaction-draft.interface';

describe('TransactionDraftSelectors', (): void => {
  /**
   * Construye un store independiente
   * para cada escenario de prueba.
   *
   * @returns Store de pruebas.
   */
  function createTestStore(): ReturnType<typeof createTransactionDraftStore> {
    return createTransactionDraftStore({
      generateIdempotencyKey: (): string => 'key-001',
    });
  }

  it('debe recuperar un borrador vacío', (): void => {
    const store: TransactionDraftStoreApi = createTestStore();

    expect(selectTransactionDraft(store.getState())).toBeNull();
  });

  it('debe recuperar el borrador guardado', (): void => {
    const store: TransactionDraftStoreApi = createTestStore();
    const draft: TransactionDraft = store.getState().saveDraft({
      amountInCents: 10000,
      recipientId: 'contact-001',
    });

    expect(selectTransactionDraft(store.getState())).toEqual(draft);
  });

  it('debe recuperar el estado actual', (): void => {
    const store: TransactionDraftStoreApi = createTestStore();

    expect(selectTransactionDraftStatus(store.getState())).toBe('empty');
  });

  it('debe impedir la revisión sin borrador', (): void => {
    const store: TransactionDraftStoreApi = createTestStore();

    expect(selectCanReviewTransaction(store.getState())).toBe(false);
  });

  it('debe permitir revisar un borrador editable', (): void => {
    const store: TransactionDraftStoreApi = createTestStore();

    store.getState().saveDraft({
      amountInCents: 10000,
      recipientId: 'contact-001',
    });

    expect(selectCanReviewTransaction(store.getState())).toBe(true);
  });

  it('debe impedir revisar una operación pendiente', (): void => {
    const store: TransactionDraftStoreApi = createTestStore();

    store.getState().saveDraft({
      amountInCents: 10000,
      recipientId: 'contact-001',
    });
    store.getState().beginSubmission();

    expect(selectCanReviewTransaction(store.getState())).toBe(false);
  });

  it('debe impedir revisar una operación incierta', (): void => {
    const store: TransactionDraftStoreApi = createTestStore();

    store.getState().saveDraft({
      amountInCents: 10000,
      recipientId: 'contact-001',
    });
    store.getState().beginSubmission();
    store.getState().markUncertain();

    expect(selectCanReviewTransaction(store.getState())).toBe(false);
  });
});
