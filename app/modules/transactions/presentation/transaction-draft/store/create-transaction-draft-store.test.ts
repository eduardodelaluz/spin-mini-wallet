import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest';

import type { TransactionDraftStoreApi } from '../types/transaction-draft-store-api.type';
import { TransactionDraftError } from '../errors/transaction-draft.error';
import { createTransactionDraftStore } from './create-transaction-draft-store';
import type { TransactionDraft } from '../contracts/transaction-draft.interface';

describe('createTransactionDraftStore', (): void => {
  const input = {
    amountInCents: 10000,
    recipientId: 'contact-001',
  };
  const generateIdempotencyKey: Mock = vi.fn<() => string>();

  let store: TransactionDraftStoreApi;

  beforeEach((): void => {
    generateIdempotencyKey.mockReset();
    generateIdempotencyKey
      .mockReturnValueOnce('key-001')
      .mockReturnValueOnce('key-002')
      .mockReturnValue('key-003');
    store = createTransactionDraftStore({
      generateIdempotencyKey,
    });
  });

  it('debe inicializarse sin borrador', (): void => {
    expect(store.getState().status).toBe('empty');
    expect(store.getState().draft).toBeNull();
    expect(generateIdempotencyKey).not.toHaveBeenCalled();
  });

  it('debe guardar un borrador válido', (): void => {
    const draft: TransactionDraft = store.getState().saveDraft(input);

    expect(draft).toEqual({
      ...input,
      idempotencyKey: 'key-001',
    });
    expect(store.getState().status).toBe('draft');
    expect(store.getState().draft).toEqual(draft);
  });

  it('debe normalizar el identificador del destinatario', (): void => {
    const draft: TransactionDraft = store.getState().saveDraft({
      ...input,
      recipientId: ' contact-001 ',
    });

    expect(draft.recipientId).toBe('contact-001');
  });

  it('debe conservar la clave cuando no existen cambios', (): void => {
    const first: TransactionDraft = store.getState().saveDraft(input);
    const second: TransactionDraft = store.getState().saveDraft(input);

    expect(first).toBe(second);
    expect(generateIdempotencyKey).toHaveBeenCalledTimes(1);
  });

  it('debe generar una nueva clave al modificar el importe', (): void => {
    store.getState().saveDraft(input);

    const draft: TransactionDraft = store.getState().saveDraft({
      ...input,
      amountInCents: 20000,
    });

    expect(draft.idempotencyKey).toBe('key-002');
  });

  it('debe generar una nueva clave al modificar el destinatario', (): void => {
    store.getState().saveDraft(input);

    const draft: TransactionDraft = store.getState().saveDraft({
      ...input,
      recipientId: 'contact-002',
    });

    expect(draft.idempotencyKey).toBe('key-002');
  });

  it('debe proteger el borrador contra modificaciones directas', (): void => {
    const draft: TransactionDraft = store.getState().saveDraft(input);

    expect(Object.isFrozen(draft)).toBe(true);
  });

  it('debe rechazar datos inválidos sin modificar el estado', (): void => {
    expect((): TransactionDraft =>
      store.getState().saveDraft({
        ...input,
        amountInCents: 0,
      })
    ).toThrow(TransactionDraftError);
    expect(store.getState().status).toBe('empty');
    expect(generateIdempotencyKey).not.toHaveBeenCalled();
  });

  it('debe iniciar el envío de un borrador', (): void => {
    store.getState().saveDraft(input);

    const draft: TransactionDraft = store.getState().beginSubmission();

    expect(store.getState().status).toBe('submitting');
    expect(draft.idempotencyKey).toBe('key-001');
  });

  it('debe impedir el envío cuando no existe borrador', (): void => {
    expect((): TransactionDraft => store.getState().beginSubmission()).toThrow(
      TransactionDraftError
    );
  });

  it('debe impedir envíos simultáneos', (): void => {
    store.getState().saveDraft(input);
    store.getState().beginSubmission();

    expect((): TransactionDraft => store.getState().beginSubmission()).toThrow(
      TransactionDraftError
    );
  });

  it('debe impedir editar una operación pendiente', (): void => {
    store.getState().saveDraft(input);
    store.getState().beginSubmission();

    expect((): TransactionDraft =>
      store.getState().saveDraft({
        ...input,
        amountInCents: 50000,
      })
    ).toThrow(TransactionDraftError);
  });

  it('debe impedir descartar una operación pendiente', (): void => {
    store.getState().saveDraft(input);
    store.getState().beginSubmission();

    expect((): void => store.getState().clearDraft()).toThrow(TransactionDraftError);
  });

  it('debe conservar la clave cuando el resultado es incierto', (): void => {
    store.getState().saveDraft(input);
    store.getState().beginSubmission();
    store.getState().markUncertain();

    expect(store.getState().status).toBe('uncertain');
    expect(store.getState().draft?.idempotencyKey).toBe('key-001');
  });

  it('debe impedir marcar una operación inexistente como incierta', (): void => {
    expect((): void => store.getState().markUncertain()).toThrow(TransactionDraftError);
  });

  it('debe impedir editar una operación incierta', (): void => {
    store.getState().saveDraft(input);
    store.getState().beginSubmission();
    store.getState().markUncertain();

    expect((): TransactionDraft => store.getState().saveDraft(input)).toThrow(
      TransactionDraftError
    );
  });

  it('debe impedir descartar una operación incierta', (): void => {
    store.getState().saveDraft(input);
    store.getState().beginSubmission();
    store.getState().markUncertain();

    expect((): void => store.getState().clearDraft()).toThrow(TransactionDraftError);
  });

  it('debe impedir reenviar directamente una operación incierta', (): void => {
    store.getState().saveDraft(input);
    store.getState().beginSubmission();
    store.getState().markUncertain();

    expect((): TransactionDraft => store.getState().beginSubmission()).toThrow(
      TransactionDraftError
    );
  });

  it('debe permitir editar después de un rechazo definitivo', (): void => {
    store.getState().saveDraft(input);
    store.getState().beginSubmission();
    store.getState().markRejected();

    expect(store.getState().status).toBe('draft');
    expect(store.getState().draft).not.toBeNull();
  });

  it('debe permitir resolver una operación incierta como rechazada', (): void => {
    store.getState().saveDraft(input);
    store.getState().beginSubmission();
    store.getState().markUncertain();
    store.getState().markRejected();

    expect(store.getState().status).toBe('draft');
  });

  it('debe rechazar transiciones inválidas de rechazo', (): void => {
    expect((): void => store.getState().markRejected()).toThrow(TransactionDraftError);
  });

  it('debe limpiar el borrador después de confirmar el éxito', (): void => {
    store.getState().saveDraft(input);
    store.getState().beginSubmission();
    store.getState().completeSubmission();

    expect(store.getState().status).toBe('empty');
    expect(store.getState().draft).toBeNull();
  });

  it('debe permitir completar una operación previamente incierta', (): void => {
    store.getState().saveDraft(input);
    store.getState().beginSubmission();
    store.getState().markUncertain();
    store.getState().completeSubmission();

    expect(store.getState().draft).toBeNull();
  });

  it('debe rechazar una finalización sin operación pendiente', (): void => {
    expect((): void => store.getState().completeSubmission()).toThrow(TransactionDraftError);
  });

  it('debe permitir cancelar un borrador editable', (): void => {
    store.getState().saveDraft(input);
    store.getState().clearDraft();

    expect(store.getState().status).toBe('empty');
    expect(store.getState().draft).toBeNull();
  });

  it('debe conservar las operaciones después de limpiar el estado', (): void => {
    store.getState().saveDraft(input);
    store.getState().clearDraft();

    const draft: TransactionDraft = store.getState().saveDraft(input);

    expect(draft.idempotencyKey).toBe('key-002');
  });

  it('debe mantener aisladas las instancias del store', (): void => {
    const anotherStore: TransactionDraftStoreApi = createTransactionDraftStore({
      generateIdempotencyKey: (): string => 'another-key',
    });

    store.getState().saveDraft(input);

    expect(anotherStore.getState().draft).toBeNull();
    expect(anotherStore.getState().status).toBe('empty');
  });

  it('debe notificar cambios a los suscriptores', (): void => {
    const listener: Mock = vi.fn();
    const unsubscribe: () => void = store.subscribe(listener);

    store.getState().saveDraft(input);

    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();

    store.getState().clearDraft();

    expect(listener).toHaveBeenCalledTimes(1);
  });
});
